-- Remove persisted JWT and switch to version-based revocation.
ALTER TABLE "users" DROP COLUMN "token";
ALTER TABLE "users" ADD COLUMN "token_version" INTEGER NOT NULL DEFAULT 1;
