import { randomUUID, randomBytes } from "node:crypto";
import { query, insert, update, transaction } from "../db/index.mjs";
import { fail, manilaToday } from "./validation.mjs";
import { digest } from "./auth.mjs";
export const scheduleLock = "perfectshots:schedule";
export const occupies = (status) => !["cancelled", "no_show", "completed"].includes(status);
export async function available(connection, date, start, end, ignoreId = "") {
  const bookings = await query(
    "SELECT id FROM bookings WHERE eventDate=? AND status NOT IN ('cancelled','no_show','completed') AND startTime < ? AND endTime > ? AND id <> ? LIMIT 1",
    [date, end, start, ignoreId],
    connection,
  );
  const blocks = await query(
    "SELECT id FROM blocked_schedules WHERE date=? AND (fullDay=TRUE OR (startTime < ? AND endTime > ?)) LIMIT 1",
    [date, end, start],
    connection,
  );
  return !bookings.length && !blocks.length;
}
const minutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
export async function saveBooking(input, user = null, id = null) {
  return transaction(async (connection) => {
    const requestHash = digest(JSON.stringify(input));
    if (!id) {
      const existing = await query(
        "SELECT id,reference,status,totalAmount,requestHash FROM bookings WHERE idempotencyKey=?",
        [input.idempotencyKey],
        connection,
      );
      if (existing.length) {
        if (existing[0].requestHash !== requestHash)
          fail(409, "This request was already used. Refresh before starting another booking.");
        const { requestHash: ignored, ...receipt } = existing[0];
        return receipt;
      }
    }
    const previous = id
      ? (await query("SELECT * FROM bookings WHERE id=? FOR UPDATE", [id], connection))[0]
      : null;
    if (id && !previous) fail(404, "Booking not found.");
    if (previous && previous.version !== input.version)
      fail(409, "Someone else updated this booking. Close and reopen it before saving.");
    const settings = (await query("SELECT value FROM settings WHERE id=1", [], connection))[0]
      ?.value;
    const terms = (
      await query(
        "SELECT content,CAST(updatedAt AS TEXT) AS version FROM terms WHERE id=1",
        [],
        connection,
      )
    )[0];
    if (!settings || !terms)
      fail(503, "Bookings are not available yet. Please contact Perfect Shots.");
    if (!user && input.termsVersion !== terms.version)
      fail(409, "Our terms have changed. Refresh this page and review them before submitting.");
    if (!user && input.eventDate < manilaToday(settings.bookingLeadDays))
      fail(422, `Please book at least ${settings.bookingLeadDays} days ahead.`, {
        eventDate: "Choose a later date.",
      });
    if (input.eventDate > manilaToday(730))
      fail(422, "Please choose an event within the next two years.", {
        eventDate: "Date is too far ahead.",
      });
    const status = user ? input.status || "pending" : "pending";
    if (
      occupies(status) &&
      !(await available(connection, input.eventDate, input.startTime, input.endTime, id || ""))
    )
      fail(409, "That schedule is unavailable. Please select another time.", {
        eventDate: "This schedule overlaps an existing booking or blocked period.",
      });
    const pkg = (
      await query("SELECT * FROM packages WHERE id=?", [input.packageId], connection)
    )[0];
    const area = (
      await query("SELECT * FROM service_areas WHERE id=?", [input.serviceAreaId], connection)
    )[0];
    const event = (
      await query("SELECT id FROM event_types WHERE id=?", [input.eventTypeId], connection)
    )[0];
    if (!pkg || (pkg.status !== "active" && previous?.packageId !== pkg.id))
      fail(422, "Select an active package.", {
        packageId: "This package is unavailable.",
      });
    if (!area || (area.status !== "active" && previous?.serviceAreaId !== area.id))
      fail(422, "Select an active service area.", {
        serviceAreaId: "This service area is unavailable.",
      });
    if (!event)
      fail(422, "Select a valid event type.", {
        eventTypeId: "Choose an event type.",
      });
    let layout = null;
    if (input.layoutId) {
      layout = (await query("SELECT * FROM layouts WHERE id=?", [input.layoutId], connection))[0];
      if (
        !layout ||
        (layout.status !== "active" && previous?.layoutId !== layout.id) ||
        (layout.packageId && layout.packageId !== pkg.id)
      )
        fail(422, "Select an available layout for this package.", {
          layoutId: "Layout unavailable.",
        });
    }
    const oldAddons = previous
      ? await query("SELECT * FROM booking_addons WHERE bookingId=?", [id], connection)
      : [];
    const addons = [];
    for (const addonId of input.addonIds) {
      const addon = (await query("SELECT * FROM addons WHERE id=?", [addonId], connection))[0];
      const old = oldAddons.find((a) => a.addonId === addonId);
      if (!addon || (addon.status !== "active" && !old))
        fail(422, "An add-on is no longer available.", {
          addonIds: "Review your selected add-ons.",
        });
      const kind = /magnet/i.test(pkg.name) ? "magnet" : "standee";
      if (addon.packageKind !== "all" && addon.packageKind !== kind)
        fail(422, "An add-on does not match this package.", {
          addonIds: "Choose compatible add-ons.",
        });
      addons.push(
        old
          ? {
              ...addon,
              name: old.name,
              price: old.price,
              durationHours: old.durationHours,
            }
          : addon,
      );
    }
    const allowed =
      Number(pkg.durationHours) + addons.reduce((sum, a) => sum + Number(a.durationHours), 0);
    if (!user && minutes(input.endTime) - minutes(input.startTime) !== Math.round(allowed * 60))
      fail(422, `Your selection covers ${allowed} hours. Please update the schedule.`, {
        endTime: `Select ${allowed} hours of coverage.`,
      });
    const packagePrice =
      previous?.packageId === pkg.id ? Number(previous.packagePrice) : Number(pkg.price);
    const travelFee =
      previous?.serviceAreaId === area.id ? Number(previous.travelFee) : Number(area.fee);
    const totalAmount =
      Math.round(
        (packagePrice + travelFee + addons.reduce((sum, a) => sum + Number(a.price), 0)) * 100,
      ) / 100;
    const amountPaid = user ? input.amountPaid || 0 : 0;
    const paymentStatus = user ? input.paymentStatus || "unpaid" : "unpaid";
    if (
      amountPaid > totalAmount ||
      (paymentStatus === "paid" && amountPaid !== totalAmount) ||
      (["unpaid", "refunded"].includes(paymentStatus) && amountPaid !== 0) ||
      (paymentStatus === "deposit_paid" && (amountPaid <= 0 || amountPaid >= totalAmount))
    )
      fail(422, "Payment amount and status must agree.", {
        amountPaid:
          "Use 0 for unpaid/refunded, the full total for paid, or a partial amount for deposit paid.",
      });
    const client = {
      name: input.clientName,
      email: input.email,
      phone: input.phone,
      address: input.venue,
    };
    const clientId = previous?.clientId || randomUUID();
    if (previous) await update("clients", clientId, client, connection);
    else await insert("clients", { id: clientId, ...client }, connection);
    const values = {
      clientId,
      packageId: pkg.id,
      packageName: previous?.packageId === pkg.id ? previous.packageName : pkg.name,
      packagePrice,
      eventTypeId: input.eventTypeId,
      eventDate: input.eventDate,
      startTime: input.startTime,
      endTime: input.endTime,
      venue: input.venue,
      serviceAreaId: area.id,
      serviceAreaName: previous?.serviceAreaId === area.id ? previous.serviceAreaName : area.name,
      travelFee,
      layoutId: input.layoutId,
      layoutName: previous?.layoutId === input.layoutId ? previous.layoutName : layout?.name || "",
      celebrant: input.celebrant,
      theme: input.theme,
      notes: input.notes,
      adminNotes: user ? input.adminNotes || "" : "",
      status,
      paymentStatus,
      amountPaid,
      totalAmount,
    };
    const bookingId = id || randomUUID();
    const reference =
      previous?.reference ||
      `PS-${input.eventDate.replaceAll("-", "")}-${randomBytes(5).toString("hex").toUpperCase()}`;
    if (previous)
      await update("bookings", id, { ...values, version: previous.version + 1 }, connection);
    else
      await insert(
        "bookings",
        {
          id: bookingId,
          reference,
          ...values,
          termsContent: terms.content,
          idempotencyKey: input.idempotencyKey,
          requestHash,
        },
        connection,
      );
    if (previous) await query("DELETE FROM booking_addons WHERE bookingId=?", [id], connection);
    for (const a of addons)
      await insert(
        "booking_addons",
        {
          bookingId,
          addonId: a.id,
          name: a.name,
          price: a.price,
          durationHours: a.durationHours,
        },
        connection,
      );
    await insert(
      "booking_history",
      {
        bookingId,
        status,
        note: previous ? "Booking details updated." : "Booking request received.",
        adminId: user?.id || null,
      },
      connection,
    );
    return { id: bookingId, reference, status, totalAmount };
  }, scheduleLock);
}
export const bookingSelect = `SELECT b.*,b."eventDate"::text AS "eventDate",c.name AS "clientName",c.email,c.phone,e.name AS "eventType" FROM bookings b JOIN clients c ON b.clientId=c.id JOIN event_types e ON e.id=b.eventTypeId`;
export async function bookingDetail(id) {
  const b = (await query(`${bookingSelect} WHERE b.id=?`, [id]))[0];
  if (!b) fail(404, "Booking not found.");
  delete b.requestHash;
  delete b.idempotencyKey;
  return {
    ...b,
    startTime: b.startTime.slice(0, 5),
    endTime: b.endTime.slice(0, 5),
    addons: await query("SELECT * FROM booking_addons WHERE bookingId=?", [id]),
    history: await query(
      "SELECT status,note,createdAt FROM booking_history WHERE bookingId=? ORDER BY id DESC",
      [id],
    ),
  };
}
