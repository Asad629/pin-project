interface IUserToken {
  id: string;
  userId?: string;
  tenantId: string;
  roleId: string;
  scope: "OWN" | "TEAMS" | "ALL";
  permissions: string[];
  type: "access" | "refresh" | "tenant-selection";
}

export default IUserToken;
