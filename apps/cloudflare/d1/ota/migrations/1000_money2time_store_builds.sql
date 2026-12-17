-- money2time's own record of the store builds deploy.yml has submitted, one row
-- per platform and native fingerprint (README: OTA updates). `plan` reads it to
-- decide that a push whose fingerprint already shipped in a store build goes out
-- as an OTA bundle. HotUpdater's `native_builds` registry would say the same,
-- but `hot-updater native-build import` refuses this app's Android builds: their
-- dex holds other SHA-256 strings beside the fingerprint (AMBIGUOUS_FINGERPRINT).
-- Not a HotUpdater table; its own migrations never touch it.
CREATE TABLE IF NOT EXISTS "money2time_store_builds" (
  "platform" TEXT NOT NULL,
  "fingerprint_hash" TEXT NOT NULL,
  "app_version" TEXT,
  "build_number" TEXT,
  "git_commit" TEXT NOT NULL,
  "registered_at_ms" INTEGER NOT NULL,
  PRIMARY KEY ("platform", "fingerprint_hash")
);
