-- AlterTable
ALTER TABLE "User" ADD COLUMN "guestToken" TEXT,
ADD COLUMN "isGuest" BOOLEAN NOT NULL DEFAULT false,
ALTER COLUMN "passwordHash" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "User_guestToken_key" ON "User"("guestToken");
