import { z } from "zod";
export const recordStatus = z.enum(["active", "inactive", "archived"]);
export const bookingStatuses = [
  "pending",
  "under_review",
  "confirmed",
  "completed",
  "cancelled",
  "requires_changes",
  "no_show",
];
const text = (max = 120) => z.string().trim().min(1, "This field is required.").max(max);
const optional = (max = 2000) => z.string().trim().max(max).default("");
export const money = z.number().finite().min(0).max(9999999.99).multipleOf(0.01);
export const date = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date.")
  .refine(
    (s) => !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s,
    "Choose a valid date.",
  );
export const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Choose a valid time.");
const image = z
  .string()
  .max(500)
  .refine(
    (s) => s === "" || /^\/(media\/(packages|samples)\/|uploads\/)[a-zA-Z0-9_/%(). -]+$/.test(s),
    "Choose an uploaded image.",
  );
const referenceId = z.string().min(1).max(64);
const nullableId = referenceId.nullable().default(null);
const common = { name: text(), status: recordStatus.default("active") };
export const schemas = {
  packages: z
    .object({
      ...common,
      description: text(2000),
      price: money,
      image,
      inclusions: z.array(text(300)).min(1).max(30),
      durationHours: z.number().min(0.5).max(12),
      outputType: text(40),
    })
    .strict(),
  addons: z
    .object({
      ...common,
      description: text(2000),
      price: money,
      image,
      durationHours: z.number().min(0).max(8),
      packageKind: z.enum(["all", "standee", "magnet"]),
    })
    .strict(),
  layouts: z
    .object({
      ...common,
      image: image.refine(Boolean, "Choose an image."),
      eventTypeId: nullableId,
      packageId: nullableId,
    })
    .strict(),
  samples: z
    .object({
      ...common,
      image: image.refine(Boolean, "Choose an image."),
      eventTypeId: nullableId,
      packageId: nullableId,
      featured: z.boolean(),
      displayOrder: z.number().int().min(0).max(100000),
    })
    .strict(),
  areas: z.object({ ...common, fee: money, notes: optional() }).strict(),
  blocked: z
    .object({
      date,
      startTime: time.nullable(),
      endTime: time.nullable(),
      fullDay: z.boolean(),
      reason: text(250),
    })
    .strict()
    .refine((b) => b.fullDay || (b.startTime && b.endTime && b.startTime < b.endTime), {
      path: ["endTime"],
      message: "End time must be after start time.",
    }),
  accounts: z
    .object({
      ...common,
      email: z
        .email()
        .max(190)
        .transform((s) => s.toLowerCase()),
      role: z.enum(["Super Admin", "Manager", "Staff"]),
      password: z.string().min(12, "Use at least 12 characters.").max(128).optional(),
    })
    .strict(),
  feedback: z.object({ status: z.enum(["pending", "approved", "hidden", "archived"]) }).strict(),
};
export const settingsSchema = z
  .object({
    businessName: text(),
    email: z.union([z.email().max(190), z.literal("")]),
    phone: optional(30),
    facebook: z.union([z.url().startsWith("https://www.facebook.com/"), z.literal("")]),
    bookingLeadDays: z.number().int().min(0).max(365),
    operatingHours: text(200),
    paymentInstructions: text(2000),
  })
  .strict();
export const bookingSchema = z
  .object({
    clientName: text(),
    email: z
      .email()
      .max(190)
      .transform((s) => s.toLowerCase()),
    phone: z
      .string()
      .transform((s) => s.replace(/[\s()-]/g, ""))
      .refine((s) => /^(\+63|0)9\d{9}$/.test(s), "Enter a valid Philippine mobile number."),
    packageId: referenceId,
    addonIds: z
      .array(referenceId)
      .max(20)
      .refine((a) => new Set(a).size === a.length, "Choose each add-on once."),
    eventTypeId: referenceId,
    eventDate: date,
    startTime: time,
    endTime: time,
    venue: text(500),
    serviceAreaId: referenceId,
    layoutId: nullableId,
    celebrant: optional(120),
    theme: optional(200),
    notes: optional(4000),
    acceptedTerms: z.literal(true, { error: "Accept the terms to continue." }),
    termsVersion: text(40),
    idempotencyKey: z.uuid(),
  })
  .strict()
  .refine((b) => b.startTime < b.endTime, {
    path: ["endTime"],
    message: "End time must be after start time on the same day.",
  });
export const bookingUpdateSchema = bookingSchema.safeExtend({
  status: z.enum(bookingStatuses),
  paymentStatus: z.enum(["unpaid", "deposit_paid", "paid", "refunded"]),
  amountPaid: money,
  adminNotes: optional(4000),
  version: z.number().int().positive(),
});
export function parse(schema, value) {
  const result = schema.safeParse(value);
  if (result.success) return result.data;
  const fields = {};
  for (const e of result.error.issues) fields[e.path[0] || "form"] ||= e.message;
  throw Object.assign(new Error("Please check the highlighted fields."), {
    status: 422,
    fields,
  });
}
export function fail(status, message, fields) {
  throw Object.assign(new Error(message), { status, fields });
}
export function manilaToday(leadDays = 0) {
  const now = new Date(Date.now() + 8 * 3600000 + leadDays * 86400000);
  return now.toISOString().slice(0, 10);
}
