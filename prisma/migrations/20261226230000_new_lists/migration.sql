-- Existing members get the current time, so nobody sees their old lists as new.
ALTER TABLE "list_member" ADD COLUMN     "seenAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP;
