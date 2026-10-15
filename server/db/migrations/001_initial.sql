CREATE TABLE admin_users (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  "passwordHash" VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'Staff' CHECK (role IN ('Super Admin','Manager','Staff')),
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive','archived')),
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
-- statement
CREATE TABLE sessions (
  "tokenHash" CHAR(64) PRIMARY KEY,
  "adminId" CHAR(36) NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  "csrfToken" CHAR(64) NOT NULL,
  "expiresAt" TIMESTAMPTZ NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
-- statement
CREATE INDEX sessions_expires_at_idx ON sessions ("expiresAt");
-- statement
CREATE TABLE event_types (
  id VARCHAR(40) PRIMARY KEY,
  name VARCHAR(80) NOT NULL UNIQUE
);
-- statement
CREATE TABLE packages (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  description TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
  image VARCHAR(500) NOT NULL DEFAULT '',
  inclusions JSONB NOT NULL,
  "durationHours" DECIMAL(4,2) NOT NULL DEFAULT 2 CHECK ("durationHours" > 0),
  "outputType" VARCHAR(40) NOT NULL DEFAULT '4R',
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive','archived')),
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
-- statement
CREATE INDEX packages_status_idx ON packages (status);
-- statement
CREATE TABLE addons (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  description TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
  image VARCHAR(500) NOT NULL DEFAULT '',
  "durationHours" DECIMAL(4,2) NOT NULL DEFAULT 0 CHECK ("durationHours" >= 0),
  "packageKind" VARCHAR(20) NOT NULL DEFAULT 'all' CHECK ("packageKind" IN ('all','standee','magnet')),
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive','archived')),
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
-- statement
CREATE TABLE service_areas (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  fee DECIMAL(10,2) NOT NULL DEFAULT 0 CHECK (fee >= 0),
  notes TEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive','archived')),
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
-- statement
CREATE TABLE layouts (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  image VARCHAR(500) NOT NULL,
  "eventTypeId" VARCHAR(40) REFERENCES event_types(id),
  "packageId" VARCHAR(64) REFERENCES packages(id),
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive','archived')),
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
-- statement
CREATE TABLE sample_outputs (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  image VARCHAR(500) NOT NULL,
  "packageId" VARCHAR(64) REFERENCES packages(id),
  "eventTypeId" VARCHAR(40) REFERENCES event_types(id),
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  "displayOrder" INT NOT NULL DEFAULT 0,
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive','archived')),
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
-- statement
CREATE INDEX sample_outputs_status_order_idx ON sample_outputs (status, "displayOrder");
-- statement
CREATE TABLE clients (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  address VARCHAR(500) NOT NULL DEFAULT '',
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
-- statement
CREATE INDEX clients_email_idx ON clients (email);
-- statement
CREATE INDEX clients_phone_idx ON clients (phone);
-- statement
CREATE TABLE bookings (
  id CHAR(36) PRIMARY KEY,
  reference VARCHAR(40) NOT NULL UNIQUE,
  "clientId" CHAR(36) NOT NULL REFERENCES clients(id),
  "packageId" VARCHAR(64) NOT NULL REFERENCES packages(id),
  "packageName" VARCHAR(120) NOT NULL,
  "packagePrice" DECIMAL(10,2) NOT NULL,
  "eventTypeId" VARCHAR(40) NOT NULL REFERENCES event_types(id),
  "eventDate" DATE NOT NULL,
  "startTime" TIME NOT NULL,
  "endTime" TIME NOT NULL,
  venue VARCHAR(500) NOT NULL,
  "serviceAreaId" VARCHAR(64) NOT NULL REFERENCES service_areas(id),
  "serviceAreaName" VARCHAR(120) NOT NULL,
  "travelFee" DECIMAL(10,2) NOT NULL,
  "layoutId" VARCHAR(64) REFERENCES layouts(id),
  "layoutName" VARCHAR(120) NOT NULL DEFAULT '',
  celebrant VARCHAR(120) NOT NULL DEFAULT '',
  theme VARCHAR(200) NOT NULL DEFAULT '',
  status VARCHAR(30) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','under_review','confirmed','completed','cancelled','requires_changes','no_show')),
  "paymentStatus" VARCHAR(20) NOT NULL DEFAULT 'unpaid' CHECK ("paymentStatus" IN ('unpaid','deposit_paid','paid','refunded')),
  "amountPaid" DECIMAL(10,2) NOT NULL DEFAULT 0,
  "totalAmount" DECIMAL(10,2) NOT NULL,
  notes TEXT NOT NULL,
  "adminNotes" TEXT NOT NULL,
  "termsContent" TEXT NOT NULL,
  "idempotencyKey" CHAR(36) NOT NULL UNIQUE,
  "requestHash" CHAR(64) NOT NULL,
  version INT NOT NULL DEFAULT 1,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK ("endTime" > "startTime"),
  CHECK ("totalAmount" >= 0),
  CHECK ("amountPaid" >= 0 AND "amountPaid" <= "totalAmount")
);
-- statement
CREATE INDEX bookings_event_status_idx ON bookings ("eventDate", status);
-- statement
CREATE INDEX bookings_status_created_idx ON bookings (status, "createdAt");
-- statement
CREATE TABLE booking_addons (
  "bookingId" CHAR(36) NOT NULL REFERENCES bookings(id),
  "addonId" VARCHAR(64) NOT NULL REFERENCES addons(id),
  name VARCHAR(120) NOT NULL,
  price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
  "durationHours" DECIMAL(4,2) NOT NULL,
  PRIMARY KEY ("bookingId", "addonId")
);
-- statement
CREATE TABLE booking_history (
  id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  "bookingId" CHAR(36) NOT NULL REFERENCES bookings(id),
  status VARCHAR(30) NOT NULL,
  note VARCHAR(500) NOT NULL,
  "adminId" CHAR(36) REFERENCES admin_users(id),
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
-- statement
CREATE INDEX booking_history_booking_created_idx ON booking_history ("bookingId", "createdAt");
-- statement
CREATE TABLE blocked_schedules (
  id CHAR(36) PRIMARY KEY,
  date DATE NOT NULL,
  "startTime" TIME,
  "endTime" TIME,
  "fullDay" BOOLEAN NOT NULL DEFAULT TRUE,
  reason VARCHAR(250) NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK ("fullDay" = TRUE OR ("startTime" IS NOT NULL AND "endTime" IS NOT NULL AND "endTime" > "startTime"))
);
-- statement
CREATE INDEX blocked_schedules_date_idx ON blocked_schedules (date);
-- statement
CREATE TABLE feedback (
  id CHAR(36) PRIMARY KEY,
  "bookingId" CHAR(36) NOT NULL UNIQUE REFERENCES bookings(id),
  name VARCHAR(120) NOT NULL,
  rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  message TEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','hidden','archived')),
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
-- statement
CREATE INDEX feedback_status_idx ON feedback (status);
-- statement
CREATE TABLE terms (
  id SMALLINT PRIMARY KEY CHECK (id = 1),
  content TEXT NOT NULL,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
-- statement
CREATE TABLE settings (
  id SMALLINT PRIMARY KEY CHECK (id = 1),
  value JSONB NOT NULL,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
