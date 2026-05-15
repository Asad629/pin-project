-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('PIN_ASSIGNED', 'PIN_UNASSIGNED', 'PIN_REASSIGNED_FOLLOWERS', 'PIN_RESOLVED', 'PIN_STATUS_CHANGED', 'NOTE_ADDED', 'PIN_OVERDUE', 'PIN_REMINDER', 'FOLLOWER_ADDED');

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "type" "NotificationType" NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "data" JSONB,
    "recipientId" TEXT NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "readAt" TIMESTAMP(3),
    "incidentId" TEXT,
    "noteId" TEXT,
    "isAssignee" BOOLEAN NOT NULL DEFAULT false,
    "isFollower" BOOLEAN NOT NULL DEFAULT false,
    "isReporter" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Notification_recipientId_isRead_idx" ON "Notification"("recipientId", "isRead");

-- CreateIndex
CREATE INDEX "Notification_recipientId_createdAt_idx" ON "Notification"("recipientId", "createdAt");

-- CreateIndex
CREATE INDEX "Notification_recipientId_isAssignee_idx" ON "Notification"("recipientId", "isAssignee");

-- CreateIndex
CREATE INDEX "Notification_recipientId_isFollower_idx" ON "Notification"("recipientId", "isFollower");

-- CreateIndex
CREATE INDEX "Notification_incidentId_idx" ON "Notification"("incidentId");

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "Employee"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_incidentId_fkey" FOREIGN KEY ("incidentId") REFERENCES "Incident"("id") ON DELETE SET NULL ON UPDATE CASCADE;
