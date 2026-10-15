export const SYSTEM_PACKAGE_TYPES = [
  "4R Standee",
  "4R Magnet",
  "Strip Bookmark Standee",
  "Strip Bookmark Magnet",
  "Strip with Message Non-Magnet",
  "Strip with Message Magnet",
  "Polaroid Standee",
  "Polaroid Standee Magnet",
] as const;

export const SYSTEM_EVENT_TYPES = [
  "Birthday",
  "Debut",
  "Wedding",
  "Graduation",
  "Christening",
  "Anniversary",
  "Corporate Event",
  "Family Event",
  "Party",
  "Other",
] as const;

export type SystemPackageType = (typeof SYSTEM_PACKAGE_TYPES)[number];
export type SystemEventType = (typeof SYSTEM_EVENT_TYPES)[number];
