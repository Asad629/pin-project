import prisma from "@pin/database";

export function getFullName(person: {
  firstName: string;
  lastName: string;
}): string {
  return `${person.firstName} ${person.lastName}`.trim();
}

export async function getPerformerName(userId: string): Promise<string> {
  const user = await prisma.user.findFirst({
    where: { id: userId },
    select: { firstName: true, lastName: true },
  });
  return user ? getFullName(user) : "Unknown";
}
