import type { Prisma } from "@pin/database/generated/client";

export const tenantConfigInclude = {
  levels: {
    orderBy: [{ sortOrder: "asc" as const }, { name: "asc" as const }],
  },
};

const userDepartmentsInclude = {
  departments: true,
  role: true,
} as const;

export const mediaWithUploader = {
  where: { deletedAt: null },
  include: {
    uploadedBy: {
      include: userDepartmentsInclude,
    },
  },
  orderBy: { uploadedAt: "desc" } as const,
};

export const userWithDepartments = {
  include: userDepartmentsInclude,
} as const;

export const departmentSelect = {
  select: {
    id: true,
    name: true,
    color: true,
    icon: true,
  },
} as const;

export const userReferenceSelect = {
  select: {
    id: true,
    firstName: true,
    lastName: true,
    profilePicture: true,
    departments: {
      ...departmentSelect,
      take: 1,
    },
    role: {
      select: {
        id: true,
        name: true,
        scope: true,
        permissions: true,
        isLocked: true,
      },
    },
  },
} as const;

const locationReferenceSelect = {
  select: {
    id: true,
    name: true,
  },
} as const;

const equipmentReferenceSelect = {
  select: {
    id: true,
    name: true,
  },
} as const;

export const seriesListInclude = {
  _count: { select: { occurrences: true } },
  pausedBy: userReferenceSelect,
  assignee: userReferenceSelect,
  department: departmentSelect,
} as const;

export const seriesDetailInclude = {
  ...seriesListInclude,
  createdBy: userReferenceSelect,
  followers: {
    include: {
      user: userReferenceSelect,
    },
  },
  media: true,
  checklistItems: { orderBy: { position: "asc" as const } },
  formFields: { orderBy: { position: "asc" as const } },
  pinGroup: { select: { id: true, title: true } },
  location: locationReferenceSelect,
  equipment: equipmentReferenceSelect,
} as const;

export const pinLogWithRelations = {
  include: {
    performedBy: userReferenceSelect,
    assignee: userReferenceSelect,
    oldAssignee: userReferenceSelect,
    newAssignee: userReferenceSelect,
    oldDepartment: departmentSelect,
    newDepartment: departmentSelect,
    oldLocation: locationReferenceSelect,
    newLocation: locationReferenceSelect,
    oldEquipment: equipmentReferenceSelect,
    newEquipment: equipmentReferenceSelect,
    followers: {
      include: {
        user: userReferenceSelect,
      },
    },
  },
} as const;

export const incidentLogWithRelations = {
  include: {
    performedBy: userReferenceSelect,
    oldLocation: locationReferenceSelect,
    newLocation: locationReferenceSelect,
    followers: {
      include: {
        user: userReferenceSelect,
      },
    },
  },
} as const;

export const pinListInclude = {
  assignee: { include: userDepartmentsInclude },
  reportedBy: { include: userDepartmentsInclude },
  department: true,
  location: true,
  convertedToIncident: { select: { id: true, caseId: true, status: true } },
  equipment: {
    include: {
      equipmentType: true,
      manufacturer: true,
    },
  },
  recurrence: true,
  followers: { where: { deletedAt: null }, include: userDepartmentsInclude },
  projects: { select: { id: true, title: true, status: true } },
  completion: {
    include: {
      completedBy: { include: userDepartmentsInclude },
    },
  },
} as const;

export const pinsWithFullRelations = {
  where: {
    deletedAt: null,
  },
  include: {
    ...pinListInclude,
    formFields: {
      include: {
        value: true,
        modifier: {
          include: userDepartmentsInclude,
        },
      },
      orderBy: { position: "asc" as const },
    },
  },
  orderBy: { createdAt: "desc" as const },
};

export const pinForNotifications = {
  assignee: {
    select: {
      id: true,
      firstName: true,
      lastName: true,
      departments: true,
    },
  },
  department: { select: { id: true, name: true } },
  location: { select: { id: true, name: true } },
  followers: { where: { deletedAt: null }, select: { id: true } },
  reportedBy: { select: { id: true } },
  recurrence: { select: { frequency: true } },
} as const;

export type PinForNotifications = Prisma.PinGetPayload<{
  include: typeof pinForNotifications;
}>;

export const pinGroupListInclude = {
  createdBy: userWithDepartments,
  _count: {
    select: {
      members: true,
    },
  },
} as const;

export const pinGroupInclude = {
  createdBy: userWithDepartments,
  members: {
    include: {
      pin: {
        include: pinListInclude,
      },
      addedBy: userWithDepartments,
    },
  },
} as const;

export const incidentListInclude = {
  reportedBy: { include: userDepartmentsInclude },
  assignee: { include: userDepartmentsInclude },
  location: true,
  equipment: {
    include: {
      equipmentType: true,
      manufacturer: true,
      location: true,
    },
  },
  followers: { where: { deletedAt: null }, include: userDepartmentsInclude },
  completion: {
    include: {
      completedBy: { include: userDepartmentsInclude },
    },
  },
  media: mediaWithUploader,
  _count: { select: { reports: true } },
} as const;

export const incidentDetailInclude = {
  ...incidentListInclude,
  reports: {
    include: {
      createdBy: { include: userDepartmentsInclude },
      updatedBy: { include: userDepartmentsInclude },
      persons: true,
    },
    orderBy: { reportNumber: "asc" as const },
  },
  convertedFromPin: {
    include: {
      location: true,
      department: true,
      assignee: { include: userDepartmentsInclude },
      reportedBy: { include: userDepartmentsInclude },
      completion: true,
    },
  },
} as const;

export const relatedPinsInclude = {
  reportedBy: userWithDepartments,
  assignee: userWithDepartments,
  department: true,
  location: true,
  equipment: {
    include: {
      equipmentType: true,
      manufacturer: true,
    },
  },
  completion: {
    include: {
      completedBy: {
        include: userDepartmentsInclude,
      },
    },
  },
  recurrence: true,
} as const;

export const equipmentLogInclude = {
  performedBy: {
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      departments: true,
    },
  },
} as const;

export const equipmentListInclude = {
  equipmentType: true,
  manufacturer: true,
  createdBy: {
    select: { id: true, firstName: true, lastName: true, email: true },
  },
  departments: true,
  location: true,
  media: mediaWithUploader,
} as const;

export const equipmentDetailInclude = {
  equipmentType: true,
  manufacturer: true,
  createdBy: { include: userDepartmentsInclude },
  departments: true,
  location: true,
  media: mediaWithUploader,
} as const;

export const inventoryInclude = {
  department: true,
  category: true,
  supplier: true,
  equipment: {
    select: {
      id: true,
      name: true,
      equipmentType: true,
      manufacturer: true,
      createdBy: {
        include: userDepartmentsInclude,
      },
      departments: true,
      location: true,
      levelId: true,
    },
  },
  location: true,
  createdBy: userWithDepartments,
  media: mediaWithUploader,
} as const;
