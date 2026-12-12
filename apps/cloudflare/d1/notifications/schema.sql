-- The notifications Worker's database (apps/cloudflare/workers/notifications).
-- Re-applied on every deploy (CI), so every statement is idempotent.

-- The phones that get push notifications: one row per Expo push token, for
-- the Cloud Sync account the phone is signed in to. A token signed in to
-- another account moves to it. The app sends its row again when anything in
-- it changes and at least once a week, so `updated_at` says the phone is
-- still there; the cron drops rows not seen for 60 days.
--   install_id  the app's App User ID (`m2t_…`): signing out drops its rows.
--   platform    ios | android
--   locale      the app's language (en, ms, zh-Hant…): messages are written in it.
--   topics      the kinds of notification the phone takes, comma-separated
--               (`groups`: someone added a bill or payment with you).
CREATE TABLE IF NOT EXISTS push_devices (
  token TEXT NOT NULL PRIMARY KEY,
  user_id TEXT NOT NULL,
  install_id TEXT,
  platform TEXT NOT NULL,
  locale TEXT NOT NULL,
  topics TEXT NOT NULL DEFAULT '',
  app_version TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS push_devices_user_idx ON push_devices (user_id);
CREATE INDEX IF NOT EXISTS push_devices_install_idx ON push_devices (install_id);
CREATE INDEX IF NOT EXISTS push_devices_updated_idx ON push_devices (updated_at);

-- Expo's ticket for each push it accepted, until its receipt is read (15
-- minutes on; Expo keeps receipts for a day). A receipt saying the device is
-- gone drops the token.
CREATE TABLE IF NOT EXISTS push_tickets (
  id TEXT NOT NULL PRIMARY KEY,
  token TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS push_tickets_created_idx ON push_tickets (created_at);
