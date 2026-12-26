-- CreateEnum
CREATE TYPE "Friend" AS ENUM ('POPCORN', 'POINTING', 'REMOTE', 'SODA', 'WAVING');

-- CreateEnum
CREATE TYPE "CoverColour" AS ENUM ('LILAC', 'MINT', 'BLUSH', 'AMBER', 'ORANGE');

-- AlterTable
ALTER TABLE "profile" ADD COLUMN     "cover" "CoverColour" NOT NULL DEFAULT 'LILAC',
ADD COLUMN     "friend" "Friend" NOT NULL DEFAULT 'WAVING';

-- AlterTable
ALTER TABLE "watchlist_item" ADD COLUMN     "favourite" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE UNIQUE INDEX "profile_avatarPath_key" ON "profile"("avatarPath");

