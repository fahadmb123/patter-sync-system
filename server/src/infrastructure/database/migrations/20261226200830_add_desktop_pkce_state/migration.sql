ALTER TABLE "desktop_auth_codes" ADD COLUMN "code_challenge" TEXT;
ALTER TABLE "desktop_auth_codes" ADD COLUMN "state_hash" TEXT;

CREATE UNIQUE INDEX "desktop_auth_codes_state_hash_key" ON "desktop_auth_codes"("state_hash");
