import prisma from "@pin/database";

export const getLocationById = async (mappedinLocationId: string) => {
  if (mappedinLocationId) {
    const location = await prisma.locations.findFirst({
      where: {
        mappedinLocationId: mappedinLocationId,
        deletedAt: null,
      },
    });
    return location;
  }
};
