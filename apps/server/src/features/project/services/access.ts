import Boom from "@hapi/boom";
import prisma from "@pin/database";

export function buildProjectMembershipWhere(userId: string) {
  return { followers: { some: { id: userId } } };
}

export async function assertProjectAccess(
  projectId: string,
  userId: string,
): Promise<void> {
  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      deletedAt: null,
      ...buildProjectMembershipWhere(userId),
    },
    select: { id: true },
  });

  if (!project) {
    throw Boom.forbidden("You do not have access to this project");
  }
}

export async function assertProjectMediaAttached(
  projectId: string,
  mediaId: string,
) {
  const media = await prisma.media.findFirst({
    where: {
      id: mediaId,
      projects: { some: { id: projectId } },
    },
    select: { id: true },
  });

  if (!media) {
    throw Boom.notFound("Project media not found");
  }

  return media;
}
