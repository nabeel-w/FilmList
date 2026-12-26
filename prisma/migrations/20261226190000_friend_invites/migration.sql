-- CreateTable
CREATE TABLE "invite" (
    "code" TEXT NOT NULL,
    "inviterId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "invite_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "action_limit" (
    "key" TEXT NOT NULL,
    "count" INTEGER NOT NULL,
    "resetAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "action_limit_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE UNIQUE INDEX "invite_inviterId_key" ON "invite"("inviterId");

-- CreateIndex
CREATE INDEX "action_limit_resetAt_idx" ON "action_limit"("resetAt");

-- AddForeignKey
ALTER TABLE "invite" ADD CONSTRAINT "invite_inviterId_fkey" FOREIGN KEY ("inviterId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

