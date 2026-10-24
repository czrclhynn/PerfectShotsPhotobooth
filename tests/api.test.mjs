import "dotenv/config";
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { rm } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

// A separate database is mandatory. Never run integration tests against development/customer data.
process.env.DB_NAME = process.env.TEST_DB_NAME || "perfectshots_test";
process.env.NODE_ENV = "test";
if (!process.env.DB_NAME.endsWith("_test")) throw new Error("TEST_DB_NAME must end in _test.");
for (const script of ["migrate", "catalog"])
  execFileSync(process.execPath, [`server/scripts/${script}.mjs`], {
    env: process.env,
    stdio: "pipe",
  });
const { app } = await import("../server/app.mjs");
const { pool, query, insert } = await import("../server/db/index.mjs");
const { config } = await import("../server/config.mjs");
const { hashPassword } = await import("../server/services/auth.mjs");
let server, base, session, staffSession, catalog, booking, uploadPath;
const testId = randomUUID();
const password = "Test-only-" + randomUUID();
const adminId = randomUUID(),
  staffId = randomUUID();
const email = `admin-${testId}@example.test`;
const ids = {
  bookings: [],
  blocks: [],
  packages: [],
  addons: [],
  layouts: [],
  samples: [],
  areas: [],
  accounts: [],
};
const eventDate = "2027-05-15";
async function request(
  url,
  { method = "GET", body, auth = session, origin = config.origin, csrf = true } = {},
) {
  const headers = { Origin: origin };
  if (auth) {
    headers.Cookie = auth.cookie;
    if (csrf) headers["X-CSRF-Token"] = auth.csrfToken;
  }
  if (body && !(body instanceof FormData)) headers["Content-Type"] = "application/json";
  const response = await fetch(base + "/api" + url, {
    method,
    headers,
    body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  return { status: response.status, data, headers: response.headers };
}
async function signIn(email) {
  const r = await request("/auth/login", {
    method: "POST",
    auth: null,
    body: { email, password },
  });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  return {
    cookie: r.headers.get("set-cookie").split(";")[0],
    csrfToken: r.data.csrfToken,
    user: r.data.user,
  };
}
function payload(overrides = {}) {
  return {
    clientName: "Integration Test " + testId,
    email: "booking-" + testId + "@example.test",
    phone: "09170000009",
    packageId: "polaroid-standee",
    addonIds: [],
    eventTypeId: "birthday",
    eventDate,
    startTime: "14:00",
    endTime: "16:00",
    venue: "Test venue, Quezon City",
    serviceAreaId: "quezon-city",
    layoutId: null,
    celebrant: "",
    theme: "",
    notes: "",
    acceptedTerms: true,
    termsVersion: catalog.terms.version,
    idempotencyKey: randomUUID(),
    ...overrides,
  };
}
async function createEntity(entity, body) {
  const r = await request("/admin/" + entity, { method: "POST", body });
  assert.equal(r.status, 201, JSON.stringify(r.data));
  const list = await request("/admin/" + entity);
  const row = list.data.find((r) => r.name === body.name || r.reason === body.reason);
  assert.ok(row);
  ids[entity].push(row.id);
  return row;
}
before(async () => {
  await insert("admin_users", {
    id: adminId,
    name: "Integration Admin",
    email,
    passwordHash: await hashPassword(password),
    role: "Super Admin",
    status: "active",
  });
  await insert("admin_users", {
    id: staffId,
    name: "Integration Staff",
    email: "staff-" + testId + "@example.test",
    passwordHash: await hashPassword(password),
    role: "Staff",
    status: "active",
  });
  server = app.listen(0, "127.0.0.1");
  await new Promise((r) => server.once("listening", r));
  base = "http://127.0.0.1:" + server.address().port;
});
after(async () => {
  for (const id of ids.bookings) {
    const rows = await query("SELECT clientId FROM bookings WHERE id=?", [id]);
    for (const table of ["feedback", "booking_history", "booking_addons"])
      await query(`DELETE FROM ${table} WHERE bookingId=?`, [id]);
    await query("DELETE FROM bookings WHERE id=?", [id]);
    if (rows.length) await query("DELETE FROM clients WHERE id=?", [rows[0].clientId]);
  }
  for (const id of ids.blocks) await query("DELETE FROM blocked_schedules WHERE id=?", [id]);
  for (const [key, table] of [
    ["samples", "sample_outputs"],
    ["layouts", "layouts"],
    ["addons", "addons"],
    ["packages", "packages"],
    ["areas", "service_areas"],
    ["accounts", "admin_users"],
  ])
    for (const id of ids[key]) await query(`DELETE FROM ${table} WHERE id=?`, [id]);
  await query("DELETE FROM admin_users WHERE id IN (?,?)", [adminId, staffId]);
  if (uploadPath)
    await rm(path.join(config.uploads, path.basename(uploadPath)), {
      force: true,
    });
  await new Promise((r) => server.close(r));
  await pool.end();
});
test("catalog uses flyer prices and includes every real repository sample", async () => {
  const r = await request("/public/catalog", { auth: null });
  assert.equal(r.status, 200);
  catalog = r.data;
  assert.equal(catalog.packages.length, 8);
  assert.equal(catalog.samples.length, 35);
  assert.equal(catalog.packages.find((p) => p.id === "polaroid-standee").price, 3800);
  assert.equal(catalog.packages.find((p) => p.id === "4r-standee").price, 2300);
  assert.equal(catalog.packages.find((p) => p.id === "message-standee").price, 2800);
  for (const sample of catalog.samples) {
    const response = await fetch(base + sample.image);
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type"), /image/);
  }
});
test("admin endpoints reject anonymous access, cross-origin requests and bad credentials", async () => {
  assert.equal((await request("/admin/bookings", { auth: null })).status, 401);
  assert.equal(
    (
      await request("/auth/login", {
        auth: null,
        method: "POST",
        origin: "https://attacker.invalid",
        body: { email, password },
      })
    ).status,
    403,
  );
  assert.equal(
    (
      await request("/auth/login", {
        auth: null,
        method: "POST",
        body: { email, password: "incorrect" },
      })
    ).status,
    401,
  );
  session = await signIn(email);
  assert.equal(session.user.role, "Super Admin");
  assert.ok(!("passwordHash" in session.user));
  const cookie = (
    await request("/auth/login", {
      auth: null,
      method: "POST",
      body: { email, password },
    })
  ).headers.get("set-cookie");
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Strict/);
});
test("CSRF and role checks protect administrative mutations and account lists", async () => {
  assert.equal(
    (
      await request("/admin/terms", {
        method: "PUT",
        body: { content: "A valid length terms document for testing." },
        csrf: false,
      })
    ).status,
    403,
  );
  staffSession = await signIn("staff-" + testId + "@example.test");
  assert.equal((await request("/admin/accounts", { auth: staffSession })).status, 403);
  assert.equal(
    (
      await request("/admin/areas", {
        method: "POST",
        auth: staffSession,
        body: { name: "No permission", fee: 0, notes: "", status: "active" },
      })
    ).status,
    403,
  );
  const rows = await request("/admin/accounts");
  assert.ok(rows.data.every((r) => !("passwordHash" in r)));
});
test("invalid references, forged prices, invalid dates, and stale terms create no clients", async () => {
  const count = (await query("SELECT COUNT(*) AS n FROM clients"))[0].n;
  for (const overrides of [
    { packageId: "missing" },
    { addonIds: ["missing"] },
    { eventDate: "2027-02-30" },
    { termsVersion: "outdated" },
    { totalAmount: 1 },
    { endTime: "13:00" },
    { phone: "garbage" },
  ]) {
    const r = await request("/public/bookings", {
      method: "POST",
      auth: null,
      body: payload(overrides),
    });
    assert.ok([409, 422].includes(r.status), JSON.stringify(r));
  }
  assert.equal((await query("SELECT COUNT(*) AS n FROM clients"))[0].n, count);
});
test("blocked schedules reject overlapping bookings, including full-day blocks", async () => {
  const r = await request("/admin/blocked", {
    method: "POST",
    body: {
      date: "2027-05-16",
      startTime: null,
      endTime: null,
      fullDay: true,
      reason: "Full day " + testId,
    },
  });
  assert.equal(r.status, 201);
  ids.blocks.push(
    (await request("/admin/blocked")).data.find((b) => b.reason === "Full day " + testId).id,
  );
  const response = await request("/public/bookings", {
    method: "POST",
    auth: null,
    body: payload({ eventDate: "2027-05-16" }),
  });
  assert.equal(response.status, 409);
  const availability = await request("/public/availability?date=2027-05-16", {
    auth: null,
  });
  assert.deepEqual(Object.keys(availability.data.unavailable[0]), ["startTime", "endTime"]);
  assert.equal(availability.data.unavailable[0].startTime, "00:00");
});
test("booking is persisted once and totals are calculated from database prices", async () => {
  const input = payload();
  const responses = await Promise.all([
    request("/public/bookings", { method: "POST", auth: null, body: input }),
    request("/public/bookings", { method: "POST", auth: null, body: input }),
  ]);
  assert.equal(responses[0].status, 201, JSON.stringify(responses));
  assert.equal(responses[1].data.id, responses[0].data.id);
  booking = responses[0].data;
  ids.bookings.push(booking.id);
  assert.equal(booking.totalAmount, 3800);
  assert.equal(booking.status, "pending");
  const adminBookings = (
    await request("/admin/bookings?q=" + encodeURIComponent(testId))
  ).data;
  assert.equal(adminBookings.total, 1);
  assert.equal(adminBookings.items[0].clientName, "Integration Test " + testId);
  assert.equal(adminBookings.items[0].eventDate, eventDate);
  assert.equal(adminBookings.items[0].eventType, "Birthday");
  assert.equal((await request("/admin/bookings/" + booking.id)).data.eventDate, eventDate);
  assert.equal(
    (
      await request("/public/bookings", {
        method: "POST",
        auth: null,
        body: { ...input, clientName: "Changed" },
      })
    ).status,
    409,
  );
});
test("availability and the calendar reflect the saved booking and overlapping blocks fail", async () => {
  const availability = await request("/public/availability?date=" + eventDate, {
    auth: null,
  });
  assert.ok(availability.data.unavailable.some((s) => s.startTime === "14:00"));
  const calendar = await request("/admin/calendar?month=2027-05");
  assert.ok(calendar.data.bookings.some((b) => b.id === booking.id));
  assert.equal(
    (
      await request("/admin/blocked", {
        method: "POST",
        body: {
          date: eventDate,
          startTime: "15:00",
          endTime: "17:00",
          fullDay: false,
          reason: "Overlap",
        },
      })
    ).status,
    409,
  );
});
test("concurrent requests for a free slot cannot double book it", async () => {
  const responses = await Promise.all(
    [1, 2].map(() =>
      request("/public/bookings", {
        method: "POST",
        auth: null,
        body: payload({ eventDate: "2027-05-17" }),
      }),
    ),
  );
  assert.deepEqual(responses.map((r) => r.status).sort(), [201, 409]);
  ids.bookings.push(responses.find((r) => r.status === 201).data.id);
});
test("customer lookup requires matching contact and returns limited fields", async () => {
  assert.equal(
    (
      await request("/public/booking-status", {
        method: "POST",
        auth: null,
        body: { reference: booking.reference, contact: "wrong@example.test" },
      })
    ).status,
    404,
  );
  const r = await request("/public/booking-status", {
    method: "POST",
    auth: null,
    body: {
      reference: booking.reference,
      contact: "booking-" + testId + "@example.test",
    },
  });
  assert.equal(r.status, 200);
  assert.equal(r.data.status, "pending");
  for (const field of ["id", "phone", "email", "adminNotes", "requestHash", "idempotencyKey"])
    assert.ok(!(field in r.data));
});
test("booking update supports completion, rejects stale edits, and enables moderated feedback", async () => {
  const detail = (await request("/admin/bookings/" + booking.id)).data;
  const body = {
    ...payload(),
    status: "completed",
    paymentStatus: "paid",
    amountPaid: 3800,
    adminNotes: "Private note",
    version: detail.version,
  };
  const r = await request("/admin/bookings/" + booking.id, {
    method: "PUT",
    body,
  });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  assert.equal(
    (await request("/admin/bookings/" + booking.id, { method: "PUT", body })).status,
    409,
  );
  const feedback = await request("/public/feedback", {
    method: "POST",
    auth: null,
    body: {
      reference: booking.reference,
      contact: "booking-" + testId + "@example.test",
      rating: 5,
      message: "A useful test of completed booking feedback.",
      consent: true,
    },
  });
  assert.equal(feedback.status, 201);
  assert.ok(
    !(await request("/public/catalog", { auth: null })).data.feedback.some((f) =>
      f.name.includes(testId),
    ),
  );
  const item = (await request("/admin/feedback")).data.find((f) => f.bookingId === booking.id);
  assert.equal(
    (
      await request("/admin/feedback/" + item.id, {
        method: "PUT",
        body: { status: "approved" },
      })
    ).status,
    200,
  );
  assert.ok(
    (await request("/public/catalog", { auth: null })).data.feedback.some((f) => f.id === item.id),
  );
});
test("reports aggregate actual paid amounts and bookings within event dates", async () => {
  const r = await request("/admin/reports?from=2027-05-15&to=2027-05-17");
  assert.equal(r.status, 200);
  assert.equal(r.data.summary.collectedRevenue, 3800);
  assert.equal(r.data.summary.total, 2);
  assert.equal(r.data.summary.completed, 1);
  assert.equal(r.data.packages[0].count, 2);
});
test("catalog CRUD, image validation, archival, and saved price snapshots work", async () => {
  const form = new FormData();
  form.append("image", new Blob(["not an image"], { type: "image/png" }), "invalid.png");
  assert.equal((await request("/admin/uploads", { method: "POST", body: form })).status, 422);
  const fixture = await sharp({
    create: { width: 16, height: 16, channels: 3, background: "#111111" },
  })
    .png()
    .toBuffer();
  const image = new FormData();
  image.append("image", new Blob([fixture], { type: "image/png" }), "valid.png");
  const upload = await request("/admin/uploads", {
    method: "POST",
    body: image,
  });
  assert.equal(upload.status, 201, JSON.stringify(upload.data));
  uploadPath = upload.data.image;
  assert.equal((await fetch(base + uploadPath)).status, 200);
  const body = {
    name: "QA package " + testId,
    description: "Catalog integration test",
    price: 5000,
    image: uploadPath,
    inclusions: ["Test inclusion"],
    durationHours: 2,
    outputType: "Polaroid",
    status: "active",
  };
  const pkg = await createEntity("packages", body);
  const result = await request("/public/bookings", {
    method: "POST",
    auth: null,
    body: payload({ packageId: pkg.id, eventDate: "2027-05-18" }),
  });
  assert.equal(result.status, 201);
  ids.bookings.push(result.data.id);
  assert.equal(
    (
      await request("/admin/packages/" + pkg.id, {
        method: "PUT",
        body: { ...body, price: 7000, status: "archived" },
      })
    ).status,
    200,
  );
  assert.equal((await request("/admin/bookings/" + result.data.id)).data.totalAmount, 5000);
  assert.ok(
    !(await request("/public/catalog", { auth: null })).data.packages.some((p) => p.id === pkg.id),
  );
  assert.equal(
    (
      await request("/public/bookings", {
        method: "POST",
        auth: null,
        body: payload({ packageId: pkg.id, eventDate: "2027-05-19" }),
      })
    ).status,
    422,
  );
  assert.equal((await request("/admin/packages/" + pkg.id, { method: "DELETE" })).status, 405);
  for (const [entity, data] of [
    [
      "addons",
      {
        name: "QA addon " + testId,
        description: "Test add-on",
        price: 500,
        image: "",
        durationHours: 1,
        packageKind: "all",
        status: "active",
      },
    ],
    [
      "layouts",
      {
        name: "QA layout " + testId,
        image: uploadPath,
        packageId: null,
        eventTypeId: "birthday",
        status: "active",
      },
    ],
    [
      "samples",
      {
        name: "QA sample " + testId,
        image: uploadPath,
        packageId: null,
        eventTypeId: "birthday",
        status: "active",
        featured: false,
        displayOrder: 999,
      },
    ],
    [
      "areas",
      {
        name: "QA area " + testId,
        fee: 100,
        notes: "Test area",
        status: "active",
      },
    ],
  ]) {
    const item = await createEntity(entity, data);
    assert.equal(
      (
        await request("/admin/" + entity + "/" + item.id, {
          method: "PUT",
          body: { ...data, status: "inactive" },
        })
      ).status,
      200,
    );
  }
});
test("logout revokes the server session", async () => {
  assert.equal((await request("/auth/logout", { method: "POST" })).status, 204);
  assert.equal((await request("/admin/bookings")).status, 401);
});
