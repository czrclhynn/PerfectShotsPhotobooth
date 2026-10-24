import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { query, insert } from "../db/index.mjs";
import { randomUUID } from "node:crypto";
import { bookingSchema, date, parse, fail } from "../services/validation.mjs";
import { saveBooking } from "../services/bookings.mjs";
export const publicRoutes = Router();
const limited = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many requests. Please try again in a few minutes." },
});
publicRoutes.get("/catalog", async (req, res) => {
  const [packages, addons, layouts, samples, areas, eventTypes, feedback, terms, settings] =
    await Promise.all([
      query("SELECT * FROM packages WHERE status='active' ORDER BY price,name"),
      query("SELECT * FROM addons WHERE status='active' ORDER BY price"),
      query("SELECT * FROM layouts WHERE status='active' ORDER BY name"),
      query(
        "SELECT * FROM sample_outputs WHERE status='active' ORDER BY featured DESC,displayOrder,name",
      ),
      query("SELECT * FROM service_areas WHERE status='active' ORDER BY fee,name"),
      query("SELECT * FROM event_types ORDER BY name"),
      query(
        'SELECT f.id,f.name,f.rating,f.message,f.createdAt,e.name AS "eventType" FROM feedback f JOIN bookings b ON b.id=f.bookingId JOIN event_types e ON e.id=b.eventTypeId WHERE f.status=\'approved\' ORDER BY f.createdAt DESC',
      ),
      query("SELECT content,CAST(updatedAt AS TEXT) AS version FROM terms WHERE id=1"),
      query("SELECT value FROM settings WHERE id=1"),
    ]);
  if (!terms.length || !settings.length)
    fail(503, "The catalog is not available yet. Please try again later.");
  res.json({
    packages,
    addons,
    layouts,
    samples,
    areas,
    eventTypes,
    feedback,
    terms: terms[0],
    settings: settings[0].value,
  });
});
publicRoutes.get("/availability", async (req, res) => {
  const day = parse(date, req.query.date);
  const slots = await query(
    "SELECT startTime,endTime FROM bookings WHERE eventDate=? AND status NOT IN ('cancelled','no_show','completed') UNION ALL SELECT CASE WHEN fullDay THEN '00:00:00'::time ELSE startTime END,CASE WHEN fullDay THEN '23:59:59'::time ELSE endTime END FROM blocked_schedules WHERE date=?",
    [day, day],
  );
  res.json({
    date: day,
    unavailable: slots.map((s) => ({
      startTime: s.startTime.slice(0, 5),
      endTime: s.endTime.slice(0, 5),
    })),
  });
});
publicRoutes.post("/bookings", limited, async (req, res) =>
  res.status(201).json(await saveBooking(parse(bookingSchema, req.body))),
);
const lookupSchema = z
  .object({
    reference: z
      .string()
      .trim()
      .min(5)
      .max(40)
      .transform((v) => v.toUpperCase()),
    contact: z.string().trim().min(5).max(190),
  })
  .strict();
async function lookup(input) {
  const rows = await query(
    'SELECT b.id,b.reference,b.status,b.paymentStatus,b."eventDate"::text AS "eventDate",b.startTime,b.endTime,b.packageName,b.totalAmount,b.amountPaid,b.createdAt,c.name AS "clientName",e.name AS "eventType" FROM bookings b JOIN clients c ON c.id=b.clientId JOIN event_types e ON e.id=b.eventTypeId WHERE b.reference=? AND (LOWER(c.email)=LOWER(?) OR c.phone=?)',
    [input.reference, input.contact, input.contact.replace(/[\s()-]/g, "")],
  );
  if (!rows.length)
    fail(404, "No booking matches those details. Check your reference and contact information.");
  return rows[0];
}
publicRoutes.post("/booking-status", limited, async (req, res) => {
  const b = await lookup(parse(lookupSchema, req.body));
  const history = await query(
    "SELECT status,createdAt FROM booking_history WHERE bookingId=? ORDER BY id",
    [b.id],
  );
  delete b.id;
  res.json({ ...b, history });
});
publicRoutes.post("/feedback", limited, async (req, res) => {
  const data = parse(
    lookupSchema.extend({
      rating: z.number().int().min(1).max(5),
      message: z.string().trim().min(10).max(2000),
      consent: z.literal(true),
    }),
    req.body,
  );
  const b = await lookup(data);
  if (b.status !== "completed") fail(422, "Feedback opens after your event is marked completed.");
  await insert("feedback", {
    id: randomUUID(),
    bookingId: b.id,
    name: b.clientName,
    rating: data.rating,
    message: data.message,
  });
  res.status(201).json({
    message: "Thank you! Your feedback has been received and will be reviewed before publication.",
  });
});
