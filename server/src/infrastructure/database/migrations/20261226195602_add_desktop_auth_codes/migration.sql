-- CreateTable
CREATE TABLE "desktop_auth_codes" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "user_id" TEXT NOT NULL,
    "code_hash" TEXT NOT NULL,
    "expires_at" DATETIME NOT NULL,
    "consumed_at" DATETIME,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "desktop_auth_codes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "desktop_auth_codes_code_hash_key" ON "desktop_auth_codes"("code_hash");

-- CreateIndex
CREATE INDEX "desktop_auth_codes_user_id_idx" ON "desktop_auth_codes"("user_id");
