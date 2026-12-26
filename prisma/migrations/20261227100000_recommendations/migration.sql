-- AlterTable
ALTER TABLE "profile" ADD COLUMN     "recommendations" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "recommendation_set" (
    "userId" TEXT NOT NULL,
    "picks" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "recommendation_set_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "chatgpt_connection" (
    "id" TEXT NOT NULL,
    "secret" TEXT NOT NULL,
    "connected" BOOLEAN NOT NULL,
    "problem" TEXT,
    "pausedUntil" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "chatgpt_connection_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "recommendation_set" ADD CONSTRAINT "recommendation_set_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
