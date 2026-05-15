-- CreateEnum
CREATE TYPE "IncidentStatus" AS ENUM ('TODO', 'IN_PROGRESS', 'BLOCKED', 'CANCELLED', 'COMPLETE');

-- CreateEnum
CREATE TYPE "AssigneeType" AS ENUM ('EMPLOYEE', 'DEPARTMENT');

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('USER', 'MANAGER');

-- CreateTable
CREATE TABLE "Product" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Employee" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "password" TEXT NOT NULL,
    "departmentId" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "managedDepartmentId" TEXT,
    "passwordIsReset" BOOLEAN NOT NULL DEFAULT false,
    "passwordResetTokenExpiry" TIMESTAMP(3),
    "passwordResetToken" TEXT,
    "notificationIds" TEXT[],

    CONSTRAINT "Employee_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Incident" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "urgent" BOOLEAN NOT NULL DEFAULT false,
    "title" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "description" TEXT,
    "reportedById" TEXT NOT NULL,
    "departmentId" TEXT,
    "resolved" BOOLEAN NOT NULL DEFAULT false,
    "locationName" TEXT,
    "levelId" TEXT,
    "dueDate" TEXT,
    "isPrivate" BOOLEAN NOT NULL DEFAULT false,
    "reminder" TEXT,
    "images" TEXT[],
    "dueTime" TEXT,
    "assigneeId" TEXT,
    "assigneeType" "AssigneeType",
    "lastReminderSent" TIMESTAMP(3),
    "status" "IncidentStatus" NOT NULL DEFAULT 'TODO',
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "Incident_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Department" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "name" TEXT NOT NULL,
    "color" TEXT,
    "icon" TEXT,
    "image" TEXT,

    CONSTRAINT "Department_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Follower" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "incidentId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,

    CONSTRAINT "Follower_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Note" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "incidentId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "deleted" BOOLEAN NOT NULL DEFAULT false,
    "images" TEXT[],

    CONSTRAINT "Note_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NoteRead" (
    "noteId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "firstSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "isCurrentlyRead" BOOLEAN NOT NULL DEFAULT true,
    "lastToggleAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NoteRead_pkey" PRIMARY KEY ("noteId","employeeId")
);

-- CreateTable
CREATE TABLE "CompletionNoteAndImages" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "content" TEXT NOT NULL,
    "incidentId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "images" TEXT[],

    CONSTRAINT "CompletionNoteAndImages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TaskLogs" (
    "id" TEXT NOT NULL,
    "taskId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "details" JSONB NOT NULL,
    "performedBy" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TaskLogs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IncidentDailyReminder" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "incidentId" TEXT NOT NULL,
    "sentById" TEXT NOT NULL,
    "lastNotificationSent" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "IncidentDailyReminder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RelDepartmentManager" (
    "id" TEXT NOT NULL,
    "departmentId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,

    CONSTRAINT "RelDepartmentManager_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Employee_email_key" ON "Employee"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Employee_phone_key" ON "Employee"("phone");

-- CreateIndex
CREATE UNIQUE INDEX "Department_name_key" ON "Department"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Follower_incidentId_employeeId_key" ON "Follower"("incidentId", "employeeId");

-- CreateIndex
CREATE UNIQUE INDEX "Note_incidentId_employeeId_id_key" ON "Note"("incidentId", "employeeId", "id");

-- CreateIndex
CREATE INDEX "NoteRead_employeeId_firstSeenAt_idx" ON "NoteRead"("employeeId", "firstSeenAt");

-- CreateIndex
CREATE INDEX "NoteRead_noteId_idx" ON "NoteRead"("noteId");

-- CreateIndex
CREATE UNIQUE INDEX "CompletionNoteAndImages_incidentId_employeeId_id_key" ON "CompletionNoteAndImages"("incidentId", "employeeId", "id");

-- CreateIndex
CREATE INDEX "TaskLogs_taskId_idx" ON "TaskLogs"("taskId");

-- CreateIndex
CREATE INDEX "TaskLogs_performedBy_idx" ON "TaskLogs"("performedBy");

-- CreateIndex
CREATE UNIQUE INDEX "IncidentDailyReminder_incidentId_sentById_key" ON "IncidentDailyReminder"("incidentId", "sentById");

-- AddForeignKey
ALTER TABLE "Employee" ADD CONSTRAINT "Employee_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Employee" ADD CONSTRAINT "Employee_managedDepartmentId_fkey" FOREIGN KEY ("managedDepartmentId") REFERENCES "Department"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Incident" ADD CONSTRAINT "Incident_assignedDepartmentId_fkey1" FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Incident" ADD CONSTRAINT "Incident_reportedById_fkey" FOREIGN KEY ("reportedById") REFERENCES "Employee"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Follower" ADD CONSTRAINT "Follower_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Follower" ADD CONSTRAINT "Follower_incidentId_fkey" FOREIGN KEY ("incidentId") REFERENCES "Incident"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Note" ADD CONSTRAINT "Note_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Note" ADD CONSTRAINT "Note_incidentId_fkey" FOREIGN KEY ("incidentId") REFERENCES "Incident"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NoteRead" ADD CONSTRAINT "NoteRead_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NoteRead" ADD CONSTRAINT "NoteRead_noteId_fkey" FOREIGN KEY ("noteId") REFERENCES "Note"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CompletionNoteAndImages" ADD CONSTRAINT "CompletionNoteAndImages_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CompletionNoteAndImages" ADD CONSTRAINT "CompletionNoteAndImages_incidentId_fkey" FOREIGN KEY ("incidentId") REFERENCES "Incident"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IncidentDailyReminder" ADD CONSTRAINT "IncidentDailyReminder_incidentId_fkey" FOREIGN KEY ("incidentId") REFERENCES "Incident"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IncidentDailyReminder" ADD CONSTRAINT "IncidentDailyReminder_sentById_fkey" FOREIGN KEY ("sentById") REFERENCES "Employee"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RelDepartmentManager" ADD CONSTRAINT "RelDepartmentManager_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RelDepartmentManager" ADD CONSTRAINT "RelDepartmentManager_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

