export type RecordStatus = "active" | "inactive" | "archived";

export interface AddOnRecord {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  status: RecordStatus;
}

export interface MediaRecord {
  id: string;
  name: string;
  category: string;
  image: string;
  status: RecordStatus;
  featured: boolean;
  order: number;
}

export interface FeedbackRecord {
  id: string;
  name: string;
  event: string;
  rating: number;
  message: string;
  reviewed: boolean;
  public: boolean;
  createdAt: string;
}

export interface ServiceAreaRecord {
  id: string;
  city: string;
  area: string;
  fee: number;
  notes: string;
  status: RecordStatus;
}

export interface BlockedScheduleRecord {
  id: string;
  date: string;
  allDay: boolean;
  startTime: string;
  endTime: string;
  reason: string;
}

export interface AdminAccountRecord {
  id: string;
  name: string;
  email: string;
  role: "Super Admin" | "Manager" | "Staff";
  status: RecordStatus;
  lastActive: string;
}

export interface BusinessSettings {
  businessName: string;
  email: string;
  phone: string;
  facebook: string;
  bookingLeadDays: number;
  operatingHours: string;
  paymentInstructions: string;
  notifications: boolean;
}

export interface AdminData {
  addons: AddOnRecord[];
  layouts: MediaRecord[];
  samples: MediaRecord[];
  feedback: FeedbackRecord[];
  areas: ServiceAreaRecord[];
  blocked: BlockedScheduleRecord[];
  terms: string;
  accounts: AdminAccountRecord[];
  settings: BusinessSettings;
}

export const ADMIN_DATA_KEY = "perfect-shots-admin-data-v1";

export const defaultAdminData: AdminData = {
  addons: [
    {
      id: "stop-time",
      name: "1 Hour Stop Time",
      description: "Pause booth operation for one hour while the setup remains at the venue.",
      price: 600,
      image: "",
      status: "active",
    },
    {
      id: "ext-standee",
      name: "1 Hour Extension Standee",
      description: "Add one hour of coverage to a standee package.",
      price: 1000,
      image: "",
      status: "active",
    },
    {
      id: "ext-magnet",
      name: "1 Hour Extension Magnet",
      description: "Add one hour of coverage to a magnet package.",
      price: 1500,
      image: "",
      status: "active",
    },
  ],
  layouts: [],
  samples: [],
  feedback: [],
  areas: [
    { id: "qc", city: "Quezon City", area: "", fee: 0, notes: "Free transportation", status: "active" },
    { id: "manila", city: "Manila", area: "", fee: 0, notes: "Free transportation", status: "active" },
    { id: "pasig", city: "Pasig", area: "", fee: 0, notes: "Free transportation", status: "active" },
    { id: "antipolo-upper", city: "Antipolo", area: "Upper", fee: 300, notes: "Fee starts at listed amount", status: "active" },
    { id: "cavite", city: "Cavite", area: "", fee: 300, notes: "Final fee depends on venue", status: "active" },
  ],
  blocked: [
    {
      id: "maintenance-2026-10-05",
      date: "2026-10-05",
      allDay: true,
      startTime: "",
      endTime: "",
      reason: "Equipment maintenance",
    },
  ],
  terms:
    "Booking requests are subject to availability and become confirmed only after review and payment of the required reservation deposit.\n\nRescheduling is subject to availability. Please notify Perfect Shots Photobooth PH at least five days before the event.\n\nThe client is responsible for providing safe venue access, power, and an appropriate setup area.",
  accounts: [
    {
      id: "primary-admin",
      name: "Perfect Shots Admin",
      email: "admin@perfectshots.ph",
      role: "Super Admin",
      status: "active",
      lastActive: "Current session",
    },
  ],
  settings: {
    businessName: "Perfect Shots Photobooth PH",
    email: "admin@perfectshots.ph",
    phone: "",
    facebook: "",
    bookingLeadDays: 5,
    operatingHours: "Monday–Sunday, by confirmed schedule",
    paymentInstructions: "Payment instructions are provided after the booking request is reviewed.",
    notifications: true,
  },
};

export function loadAdminData(): AdminData {
  if (typeof window === "undefined") return defaultAdminData;
  try {
    const stored = window.localStorage.getItem(ADMIN_DATA_KEY);
    if (!stored) return defaultAdminData;
    const parsed = JSON.parse(stored) as Partial<AdminData>;
    return {
      ...defaultAdminData,
      ...parsed,
      settings: { ...defaultAdminData.settings, ...parsed.settings },
    };
  } catch {
    return defaultAdminData;
  }
}

export function saveAdminData(data: AdminData) {
  window.localStorage.setItem(ADMIN_DATA_KEY, JSON.stringify(data));
  window.dispatchEvent(new CustomEvent("perfect-shots-data-updated"));
}

export function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
