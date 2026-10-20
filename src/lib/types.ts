export type Status = "active" | "inactive" | "archived";
export interface Package {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  inclusions: string[];
  durationHours: number;
  outputType: string;
  status: Status;
}
export interface Addon {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  durationHours: number;
  packageKind: "all" | "standee" | "magnet";
  status: Status;
}
export interface Media {
  id: string;
  name: string;
  image: string;
  packageId: string | null;
  eventTypeId: string | null;
  status: Status;
  featured?: boolean;
  displayOrder?: number;
}
export interface Area {
  id: string;
  name: string;
  fee: number;
  notes: string;
  status: Status;
}
export interface Feedback {
  id: string;
  name: string;
  rating: number;
  message: string;
  eventType?: string;
  status?: string;
  createdAt: string;
}
export interface Settings {
  businessName: string;
  email: string;
  phone: string;
  facebook: string;
  bookingLeadDays: number;
  operatingHours: string;
  paymentInstructions: string;
}
export interface Catalog {
  packages: Package[];
  addons: Addon[];
  layouts: Media[];
  samples: Media[];
  areas: Area[];
  eventTypes: { id: string; name: string }[];
  feedback: Feedback[];
  terms: { content: string; version: string };
  settings: Settings;
}
export interface User {
  id: string;
  name: string;
  email: string;
  role: "Super Admin" | "Manager" | "Staff";
}
export const bookingStatuses = [
  "pending",
  "under_review",
  "confirmed",
  "completed",
  "cancelled",
  "requires_changes",
  "no_show",
] as const;
export type BookingStatus = (typeof bookingStatuses)[number];
export interface BookingInput {
  clientName: string;
  email: string;
  phone: string;
  packageId: string;
  addonIds: string[];
  eventTypeId: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  venue: string;
  serviceAreaId: string;
  layoutId: string | null;
  celebrant: string;
  theme: string;
  notes: string;
  acceptedTerms: boolean;
  termsVersion: string;
  idempotencyKey: string;
}
export interface Booking extends Omit<
  BookingInput,
  "acceptedTerms" | "termsVersion" | "idempotencyKey"
> {
  id: string;
  reference: string;
  packageName: string;
  packagePrice: number;
  eventType: string;
  serviceAreaName: string;
  travelFee: number;
  layoutName: string;
  status: BookingStatus;
  paymentStatus: string;
  amountPaid: number;
  totalAmount: number;
  adminNotes: string;
  version: number;
  createdAt: string;
  updatedAt: string;
  termsContent: string;
  addons: { addonId: string; name: string; price: number; durationHours: number }[];
  history: { status: string; note: string; createdAt: string }[];
}
export interface Block {
  id: string;
  date: string;
  startTime: string | null;
  endTime: string | null;
  fullDay: boolean;
  reason: string;
}
export interface Report {
  summary: {
    total: number;
    confirmed: number;
    pending: number;
    cancelled: number;
    completed: number;
    bookedRevenue: number;
    collectedRevenue: number;
  };
  monthly: { label: string; count: number }[];
  packages: { label: string; count: number }[];
  events: { label: string; count: number }[];
}
export const money = (value: number) =>
  new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(value);
export const title = (value: string) =>
  value.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());
export const today = (days = 0) =>
  new Date(Date.now() + 8 * 3600000 + days * 86400000).toISOString().slice(0, 10);
export const displayDate = (value: string) =>
  new Date(value.slice(0, 10) + "T12:00:00+08:00").toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "Asia/Manila",
  });
