-- Abhyudaya 2027 — PostgreSQL 16 Schema
-- Designed for 100,000+ registrations and high-concurrency single-day scanning

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Users (Unified login table for Devotees, Seva Volunteers, and Admins)
CREATE TABLE IF NOT EXISTS users (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name         VARCHAR(150) NOT NULL,
  email             VARCHAR(255) NOT NULL,
  mobile            VARCHAR(20),
  password_hash     TEXT NOT NULL,
  role              VARCHAR(30) NOT NULL DEFAULT 'DEVOTEE'
                    CHECK (role IN ('DEVOTEE', 'SEVA_VOLUNTEER', 'ADMIN')),
  approval_status   VARCHAR(20) NOT NULL DEFAULT 'APPROVED'
                    CHECK (approval_status IN ('PENDING', 'APPROVED', 'REJECTED', 'REVOKED')),
  -- Granular scanner permissions assigned by Admin to Seva Volunteers
  can_scan_checkin  BOOLEAN NOT NULL DEFAULT FALSE,
  can_scan_prasadam BOOLEAN NOT NULL DEFAULT FALSE,
  can_scan_gift     BOOLEAN NOT NULL DEFAULT FALSE,
  -- Outreach / Universal Ambassador referral code (e.g. ABH00001 for devotees, VOL00001 for Seva)
  referral_code     VARCHAR(32),
  is_active         BOOLEAN NOT NULL DEFAULT TRUE,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_lower
  ON users (LOWER(email));

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_mobile_unique
  ON users (mobile)
  WHERE mobile IS NOT NULL AND mobile <> '';

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_referral_code
  ON users (UPPER(referral_code))
  WHERE referral_code IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_users_role_approval
  ON users (role, approval_status)
  WHERE is_active = TRUE;

-- 2. Sequential human-readable Registration ID generator (ABH2700001, ABH2700002...)
CREATE SEQUENCE IF NOT EXISTS participant_reg_seq START 1;

-- 3. Participants (Devotees, VIPs, and Seva Volunteers with QR Entry Passes)
CREATE TABLE IF NOT EXISTS participants (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id               UUID REFERENCES users(id) ON DELETE SET NULL,
  registration_id       VARCHAR(24) NOT NULL,
  full_name             VARCHAR(150) NOT NULL,
  email                 VARCHAR(255),
  mobile                VARCHAR(20),
  gender                VARCHAR(24),
  age                   INTEGER CHECK (age IS NULL OR (age >= 1 AND age <= 120)),
  occupation            VARCHAR(40),
  institution           VARCHAR(200),
  city                  VARCHAR(120),
  district              VARCHAR(120),
  state                 VARCHAR(120),
  category              VARCHAR(20) NOT NULL DEFAULT 'YOUTH'
                        CHECK (category IN ('YOUTH', 'VIP', 'SEVA')),
  -- VIP fields (only used when category = 'VIP')
  vip_invited_by        VARCHAR(150),
  vip_designation       VARCHAR(200),
  added_by_admin_id     UUID REFERENCES users(id) ON DELETE SET NULL,
  added_by_admin_name   VARCHAR(150),
  -- Referral attribution (Universal Ambassador + Seva Volunteer)
  referred_by_user_id   UUID REFERENCES users(id) ON DELETE SET NULL,
  referred_by_code      VARCHAR(32),
  referral_source       VARCHAR(24),
  attribution_status    VARCHAR(24) NOT NULL DEFAULT 'CONFIRMED'
                        CHECK (attribution_status IN ('CONFIRMED', 'REVOKED')),
  consent_accepted      BOOLEAN NOT NULL DEFAULT TRUE,
  nasha_mukti_pledge_accepted    BOOLEAN NOT NULL DEFAULT FALSE,
  nasha_mukti_pledge_accepted_at TIMESTAMPTZ,
  -- Participant Sankalp commitment (persists across sessions and devices)
  selected_sankalp_id   VARCHAR(64),
  sankalp_selected_at   TIMESTAMPTZ,
  sankalp_status        VARCHAR(24) NOT NULL DEFAULT 'NOT_STARTED'
                        CHECK (sankalp_status IN ('NOT_STARTED', 'ACTIVE')),
  -- Extensible JSONB column for any future dynamic fields
  metadata              JSONB NOT NULL DEFAULT '{}'::jsonb,
  status                VARCHAR(20) NOT NULL DEFAULT 'ACTIVE'
                        CHECK (status IN ('ACTIVE', 'DELETED')),
  deleted_at            TIMESTAMPTZ,
  deleted_by_user_id    UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Idempotent column upgrades for existing databases
ALTER TABLE participants ADD COLUMN IF NOT EXISTS selected_sankalp_id VARCHAR(64);
ALTER TABLE participants ADD COLUMN IF NOT EXISTS sankalp_selected_at TIMESTAMPTZ;
ALTER TABLE participants ADD COLUMN IF NOT EXISTS sankalp_status VARCHAR(24) NOT NULL DEFAULT 'NOT_STARTED';
ALTER TABLE participants ADD COLUMN IF NOT EXISTS referral_source VARCHAR(24);
ALTER TABLE participants ADD COLUMN IF NOT EXISTS attribution_status VARCHAR(24) NOT NULL DEFAULT 'CONFIRMED';
ALTER TABLE participants ADD COLUMN IF NOT EXISTS nasha_mukti_pledge_accepted BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE participants ADD COLUMN IF NOT EXISTS nasha_mukti_pledge_accepted_at TIMESTAMPTZ;

CREATE UNIQUE INDEX IF NOT EXISTS idx_participants_reg_id
  ON participants (registration_id);

CREATE UNIQUE INDEX IF NOT EXISTS idx_participants_email_active
  ON participants (LOWER(email))
  WHERE email IS NOT NULL AND email <> '' AND status = 'ACTIVE';

CREATE UNIQUE INDEX IF NOT EXISTS idx_participants_mobile_active
  ON participants (mobile)
  WHERE mobile IS NOT NULL AND mobile <> '' AND status = 'ACTIVE';

CREATE INDEX IF NOT EXISTS idx_participants_category_status
  ON participants (category, status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_participants_referred_by
  ON participants (referred_by_user_id)
  WHERE referred_by_user_id IS NOT NULL AND status = 'ACTIVE';

CREATE INDEX IF NOT EXISTS idx_participants_referred_confirmed
  ON participants (referred_by_user_id, created_at DESC)
  WHERE referred_by_user_id IS NOT NULL AND status = 'ACTIVE' AND attribution_status = 'CONFIRMED';

CREATE INDEX IF NOT EXISTS idx_participants_user_id
  ON participants (user_id)
  WHERE user_id IS NOT NULL;

-- 4. Cryptographically Secure QR Tokens (Never expose sequential IDs alone)
CREATE TABLE IF NOT EXISTS qr_tokens (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id  UUID NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  token_hash      CHAR(64) NOT NULL, -- SHA-256 hex of raw QR token
  status          VARCHAR(20) NOT NULL DEFAULT 'ACTIVE'
                  CHECK (status IN ('ACTIVE', 'REVOKED')),
  issued_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  revoked_at      TIMESTAMPTZ
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_qr_tokens_hash
  ON qr_tokens (token_hash);

CREATE INDEX IF NOT EXISTS idx_qr_tokens_participant
  ON qr_tokens (participant_id)
  WHERE status = 'ACTIVE';

-- 5. Atomic Entry Check-Ins (UNIQUE participant_id prevents double-entry across concurrent gates)
CREATE TABLE IF NOT EXISTS checkins (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id    UUID NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  gate_name         VARCHAR(64) NOT NULL DEFAULT 'Main Gate',
  scanned_by_id     UUID REFERENCES users(id) ON DELETE SET NULL,
  scanned_by_name   VARCHAR(150),
  scan_method       VARCHAR(20) NOT NULL DEFAULT 'QR' CHECK (scan_method IN ('QR', 'MANUAL')),
  scanned_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_checkins_unique_participant
  ON checkins (participant_id);

-- 6. Atomic Prasadam & Gift/Kit Redemptions (100% independent of checkins and each other)
CREATE TABLE IF NOT EXISTS redemptions (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id    UUID NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  redemption_type   VARCHAR(20) NOT NULL CHECK (redemption_type IN ('PRASADAM', 'GIFT')),
  counter_name      VARCHAR(64) NOT NULL DEFAULT 'Main Counter',
  scanned_by_id     UUID REFERENCES users(id) ON DELETE SET NULL,
  scanned_by_name   VARCHAR(150),
  scan_method       VARCHAR(20) NOT NULL DEFAULT 'QR' CHECK (scan_method IN ('QR', 'MANUAL')),
  redeemed_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_redemptions_unique_per_type
  ON redemptions (participant_id, redemption_type);

-- 7. Audit Logs (Deletions, VIP creations, Seva approvals, permission changes)
CREATE TABLE IF NOT EXISTS audit_logs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id    UUID REFERENCES users(id) ON DELETE SET NULL,
  actor_name  VARCHAR(150),
  action      VARCHAR(60) NOT NULL,
  target_type VARCHAR(40) NOT NULL,
  target_id   VARCHAR(100),
  details     JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created
  ON audit_logs (created_at DESC);

-- 8. Bhagavad Gita Journey Progress (Authenticated Participant Progress & Bookmarks)
CREATE TABLE IF NOT EXISTS gita_progress (
  user_id             UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  completed_chapters  JSONB NOT NULL DEFAULT '[]'::jsonb,
  completed_topics    JSONB NOT NULL DEFAULT '[]'::jsonb,
  bookmarked_topics   JSONB NOT NULL DEFAULT '[]'::jsonb,
  last_chapter        INTEGER CHECK (last_chapter IS NULL OR (last_chapter >= 1 AND last_chapter <= 18)),
  last_topic_id       VARCHAR(64),
  last_activity_at    TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Self-Hosted Site Visits & Telemetry (Zero third-party tracking)
CREATE TABLE IF NOT EXISTS site_visits (
  id             BIGSERIAL PRIMARY KEY,
  visitor_id     VARCHAR(64) NOT NULL,
  user_id        UUID REFERENCES users(id) ON DELETE SET NULL,
  user_email     VARCHAR(255),
  user_role      VARCHAR(30),
  is_logged_in   BOOLEAN NOT NULL DEFAULT FALSE,
  page_path      VARCHAR(255) NOT NULL,
  page_title     VARCHAR(255),
  referrer       VARCHAR(500),
  ip_hash        CHAR(64),
  device_type    VARCHAR(24) NOT NULL DEFAULT 'desktop',
  browser        VARCHAR(64),
  os             VARCHAR(64),
  is_bot         BOOLEAN NOT NULL DEFAULT FALSE,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_site_visits_created_at
  ON site_visits (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_site_visits_visitor_id
  ON site_visits (visitor_id);

CREATE INDEX IF NOT EXISTS idx_site_visits_is_logged_in
  ON site_visits (is_logged_in);

CREATE INDEX IF NOT EXISTS idx_site_visits_page_path
  ON site_visits (page_path);

CREATE INDEX IF NOT EXISTS idx_site_visits_is_bot_created
  ON site_visits (is_bot, created_at DESC);
