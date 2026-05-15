import type { AuditActor } from "@/lib/auditLog";
import { createAuditLog } from "@/lib/auditLog";
import { getTenantId } from "@/lib/tenantContext";
import Boom from "@hapi/boom";
import prisma from "@pin/database";

interface EmergencyContactInput {
  name?: string;
  title?: string;
  phone?: string;
  email?: string;
}

export async function addEmergencyContact(
  locationId: string,
  input: EmergencyContactInput,
  actor: AuditActor,
) {
  const location = await prisma.locations.findFirst({
    where: { id: locationId, deletedAt: null },
    select: { id: true, name: true },
  });

  if (!location) {
    throw Boom.notFound("Location not found");
  }

  const contact = await prisma.locationEmergencyContact.create({
    data: {
      locationId,
      tenantId: getTenantId(),
      ...input,
      email: input.email || null,
    },
  });

  await createAuditLog({
    actor,
    action: "emergency_contact.create",
    resource: "emergency_contact",
    resourceId: contact.id,
    resourceName: contact.name ?? location.name,
    data: input as unknown as Record<string, unknown>,
  });

  return { data: contact };
}

export async function updateEmergencyContact(
  contactId: string,
  updateData: Partial<EmergencyContactInput>,
  actor: AuditActor,
) {
  const contact = await prisma.locationEmergencyContact.update({
    where: { id: contactId },
    data: updateData,
    include: { location: { select: { name: true } } },
  });

  await createAuditLog({
    actor,
    action: "emergency_contact.update",
    resource: "emergency_contact",
    resourceId: contactId,
    resourceName: contact.name ?? contact.location.name,
    data: updateData as unknown as Record<string, unknown>,
  });

  return { data: contact };
}

export async function deleteEmergencyContact(
  contactId: string,
  actor: AuditActor,
) {
  const contact = await prisma.locationEmergencyContact.findFirstOrThrow({
    where: { id: contactId },
    include: { location: { select: { name: true } } },
  });

  await prisma.locationEmergencyContact.update({
    where: { id: contactId },
    data: { deletedAt: new Date() },
  });

  await createAuditLog({
    actor,
    action: "emergency_contact.delete",
    resource: "emergency_contact",
    resourceId: contactId,
    resourceName: contact.name ?? contact.location.name,
    data: {
      name: contact.name,
      title: contact.title,
      phone: contact.phone,
      email: contact.email,
    } as Record<string, unknown>,
  });
}
