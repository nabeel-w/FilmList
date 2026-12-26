-- AlterTable
ALTER TABLE "list" ADD COLUMN     "cover" "CoverColour" NOT NULL DEFAULT 'MINT',
ADD COLUMN     "coverPath" TEXT,
ADD COLUMN     "friend" "Friend" NOT NULL DEFAULT 'POPCORN';

-- CreateTable
CREATE TABLE "list_invite" (
    "code" TEXT NOT NULL,
    "listId" TEXT NOT NULL,
    "role" "ListRole" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "list_invite_pkey" PRIMARY KEY ("code")
);

-- CreateIndex
CREATE UNIQUE INDEX "list_invite_listId_key" ON "list_invite"("listId");

-- CreateIndex
CREATE UNIQUE INDEX "list_coverPath_key" ON "list"("coverPath");

-- AddForeignKey
ALTER TABLE "list_invite" ADD CONSTRAINT "list_invite_listId_fkey" FOREIGN KEY ("listId") REFERENCES "list"("id") ON DELETE CASCADE ON UPDATE CASCADE;

