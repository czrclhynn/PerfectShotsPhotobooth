import { randomUUID } from "node:crypto";
import { pool, query, insert, transaction } from "../db/index.mjs";
import { production, config } from "../config.mjs";
import { digest } from "../services/auth.mjs";
if (production || !/(?:_dev|_test)$/.test(config.db.database))
  throw new Error(
    "Development seeds require NODE_ENV=development and a database name ending in _dev or _test.",
  );
try {
  await transaction(async (c) => {
    const count = (await query("SELECT COUNT(*) AS n FROM bookings", [], c))[0].n;
    if (count) {
      console.log("Database is not empty; no development records inserted or deleted.");
      return;
    }
    const terms = (await query("SELECT content FROM terms WHERE id=1", [], c))[0];
    if (!terms) throw new Error("Run db:catalog first.");
    for (const [
      name,
      email,
      phone,
      eventTypeId,
      eventDate,
      packageId,
      status,
      amountPaid,
      paymentStatus,
    ] of [
      [
        "Maricel Santos",
        "maricel@example.test",
        "09170000001",
        "birthday",
        "2026-11-14",
        "polaroid-standee",
        "confirmed",
        1900,
        "deposit_paid",
      ],
      [
        "Mark & Charize",
        "mark.charize@example.test",
        "09170000002",
        "wedding",
        "2026-11-21",
        "polaroid-magnet",
        "pending",
        0,
        "unpaid",
      ],
    ]) {
      const pkg = (await query("SELECT name,price FROM packages WHERE id=?", [packageId], c))[0];
      if (!pkg) throw new Error("Run db:catalog first.");
      const clientId = randomUUID(),
        id = randomUUID();
      await insert(
        "clients",
        {
          id: clientId,
          name,
          email,
          phone,
          address: "Development venue, Quezon City",
        },
        c,
      );
      await insert(
        "bookings",
        {
          id,
          reference: `PS-${eventDate.replaceAll("-", "")}-${
            eventTypeId === "birthday" ? "DEV001" : "DEV002"
          }`,
          clientId,
          packageId,
          packageName: pkg.name,
          packagePrice: pkg.price,
          eventTypeId,
          eventDate,
          startTime: "16:00",
          endTime: "18:00",
          venue: "Development event venue, Quezon City",
          serviceAreaId: "quezon-city",
          serviceAreaName: "Quezon City",
          travelFee: 0,
          status,
          paymentStatus,
          amountPaid,
          totalAmount: pkg.price,
          notes: "Development sample booking.",
          adminNotes: "",
          termsContent: terms.content,
          idempotencyKey: randomUUID(),
          requestHash: digest(id),
        },
        c,
      );
      await insert(
        "booking_history",
        {
          bookingId: id,
          status,
          note: "Development sample initialized.",
          adminId: null,
        },
        c,
      );
    }
    console.log("Inserted exactly two development bookings: Maricel Santos and Mark & Charize.");
  }, "perfectshots:seed");
} finally {
  await pool.end();
}
