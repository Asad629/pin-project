import {
  PinStatus,
  PrismaClient,
  RecurrenceFrequency,
} from "@pin/database/generated/client";
import { PrismaPg } from "@prisma/adapter-pg";
import argon2 from "argon2";
import "dotenv/config";
import { StreamChat } from "stream-chat";
import { v4 as uuidv4 } from "uuid";
import { syncSeedTenantLocations } from "../src/seed-location-sync.js";
import { runWithTenant } from "../src/tenant-context.js";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

const DEFAULT_TENANT_ID = "00000000-0000-4000-8000-000000000000";
const TENANT2_ID = "00000000-0000-4000-8000-000000000aaa";

const SEED_PASSWORD = "123456";

const ROLE_ADMIN_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa001";
const ROLE_MANAGER_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa002";
const ROLE_USER_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa003";
const ROLE_SYSTEM_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa004";
const ROLE_T2_ADMIN_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa005";

const ALL_PERMISSIONS = [
  "pins.read",
  "pins.write",
  "pins.reassign",
  "pins.delete",
  "equipment.read",
  "equipment.write",
  "equipment.delete",
  "inventory.read",
  "inventory.write",
  "inventory.delete",
  "incidents.read",
  "incidents.write",
  "incidents.close",
  "users.read",
  "users.write",
  "users.delete",
  "departments.read",
  "departments.write",
  "departments.delete",
  "locations.read",
  "locations.write",
  "analytics.read",
  "chat.broadcast",
  "settings.write",
];

const MANAGER_PERMISSIONS = [
  "pins.read",
  "pins.write",
  "pins.reassign",
  "equipment.read",
  "equipment.write",
  "equipment.delete",
  "inventory.read",
  "inventory.write",
  "inventory.delete",
  "users.read",
  "locations.read",
  "analytics.read",
  "chat.broadcast",
];

const MANAGER_INCIDENTS_PERMISSIONS = [
  ...MANAGER_PERMISSIONS,
  "incidents.read",
  "incidents.write",
  "incidents.close",
];

const USER_PERMISSIONS = [
  "pins.read",
  "pins.write",
  "equipment.read",
  "inventory.read",
  "locations.read",
];

const USER_INCIDENTS_PERMISSIONS = [
  ...USER_PERMISSIONS,
  "incidents.read",
  "incidents.write",
];

const seedRoles = [
  {
    id: ROLE_ADMIN_ID,
    name: "Admin",
    tenantId: DEFAULT_TENANT_ID,
    scope: "ALL" as const,
    permissions: ALL_PERMISSIONS,
    isLocked: true,
    notifyDepartmentPins: true,
    defaultOwnership: "team",
  },
  {
    id: ROLE_MANAGER_ID,
    name: "Manager",
    tenantId: DEFAULT_TENANT_ID,
    scope: "ALL" as const,
    permissions: MANAGER_PERMISSIONS,
    isLocked: false,
    notifyDepartmentPins: true,
    defaultOwnership: "team",
  },
  {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa006",
    name: "Manager + Incidents",
    tenantId: DEFAULT_TENANT_ID,
    scope: "ALL" as const,
    permissions: MANAGER_INCIDENTS_PERMISSIONS,
    isLocked: false,
    notifyDepartmentPins: true,
    defaultOwnership: "team",
  },
  {
    id: ROLE_USER_ID,
    name: "User",
    tenantId: DEFAULT_TENANT_ID,
    scope: "TEAMS" as const,
    permissions: USER_PERMISSIONS,
    isLocked: false,
    notifyDepartmentPins: false,
    defaultOwnership: "assigned",
  },
  {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa007",
    name: "User + Incidents",
    tenantId: DEFAULT_TENANT_ID,
    scope: "TEAMS" as const,
    permissions: USER_INCIDENTS_PERMISSIONS,
    isLocked: false,
    notifyDepartmentPins: false,
    defaultOwnership: "assigned",
  },
  {
    id: ROLE_SYSTEM_ID,
    name: "System",
    tenantId: DEFAULT_TENANT_ID,
    scope: "ALL" as const,
    permissions: ALL_PERMISSIONS,
    isLocked: true,
    notifyDepartmentPins: false,
    defaultOwnership: "team",
  },
  {
    id: ROLE_T2_ADMIN_ID,
    name: "Admin",
    tenantId: TENANT2_ID,
    scope: "ALL" as const,
    permissions: ALL_PERMISSIONS,
    isLocked: true,
    notifyDepartmentPins: true,
    defaultOwnership: "team",
  },
];

const defaultTenant = {
  id: DEFAULT_TENANT_ID,
  name: "American Dream",
  code: "AD",
  mappedInMapId: "american-dream",
  mappedInClientId: "656ea74809c2f8001cfcde13",
  mappedInClientSecret: "uEOyIL56lR5zK61Z0wWZRFsg65NXyVopPdfHRHku5eGLobTj",
  active: true,
  plan: "standard",
};

const tenant2 = {
  id: TENANT2_ID,
  name: "Test Tenant 2",
  code: "T2",
  mappedInMapId: "test-tenant-2",
  mappedInClientId: "test-client-id",
  mappedInClientSecret: "test-client-secret",
  active: true,
  plan: "standard",
};

const tenant2Department = {
  id: "22222222-2222-4222-8222-222222222001",
  name: "T2 Operations",
  color: "#FF0000",
  icon: null,
  image: null,
  tenantId: TENANT2_ID,
};

const tenant2User = {
  id: "22222222-2222-4222-8222-222222222201",
  firstName: "T2 MANAGER",
  lastName: "1",
  email: "t2m1@pin.com",
  phone: "999999",
  roleId: ROLE_T2_ADMIN_ID,
  tenantId: TENANT2_ID,
};

// prettier-ignore
const tenantLevels = [
  { mappedinId: 'f_65693dfab72873e8fee1d8f5', name: 'Lower Ground', shortName: 'LG', sortOrder: 0, isDefault: false, tenantId: DEFAULT_TENANT_ID },
  { mappedinId: 'f_68b9fc774fa6cbb89794418b', name: 'Mezzanine', shortName: 'M', sortOrder: 1, isDefault: false, tenantId: DEFAULT_TENANT_ID },
  { mappedinId: 'f_6567df86336d686611dd9a6b', name: 'Level 1', shortName: 'L1', sortOrder: 2, isDefault: true, tenantId: DEFAULT_TENANT_ID },
  { mappedinId: 'f_6567e023735643aec81264eb', name: 'Level 2', shortName: 'L2', sortOrder: 3, isDefault: false, tenantId: DEFAULT_TENANT_ID },
  { mappedinId: 'f_6567e048b72873e8fee1d4bf', name: 'Level 3', shortName: 'L3', sortOrder: 4, isDefault: false, tenantId: DEFAULT_TENANT_ID },
  { mappedinId: 'f_68a89ea1640457b876024c32', name: 'Roof', shortName: 'R', sortOrder: 5, isDefault: false, tenantId: DEFAULT_TENANT_ID }
];

// prettier-ignore
const departments = [
  { id: '00000000-0000-4000-8000-000000000001', createdAt: '2023-08-20T07:06:38.292Z', name: 'Other', color: '#000000', icon: 'https://dev-media.pin.works/1692515159696-91672965-Other.svg', image: null, tenantId: DEFAULT_TENANT_ID },
  { id: '00000000-0000-4000-8000-000000000002', createdAt: '2023-08-20T07:04:13.636Z', name: 'Operations', color: '#B16300', icon: 'https://dev-media.pin.works/1692515024018-674007758-Operations.svg', image: null, tenantId: DEFAULT_TENANT_ID },
  { id: '00000000-0000-4000-8000-000000000003', createdAt: '2023-08-20T07:02:56.014Z', name: 'IT', color: '#3949AB', icon: 'https://dev-media.pin.works/1692514935841-182234548-IT.svg', image: null, tenantId: DEFAULT_TENANT_ID },
  { id: '00000000-0000-4000-8000-000000000004', createdAt: '2023-08-20T07:03:32.791Z', name: 'Maintenance', color: '#8E24AA', icon: 'https://dev-media.pin.works/1692514986488-363129049-Maintenance.svg', image: null, tenantId: DEFAULT_TENANT_ID },
  { id: '00000000-0000-4000-8000-000000000005', createdAt: '2023-08-20T07:05:46.982Z', name: 'Security', color: '#1878CD', icon: 'https://dev-media.pin.works/1692515118984-453824778-Security.svg', image: null, tenantId: DEFAULT_TENANT_ID },
  { id: '00000000-0000-4000-8000-000000000006', createdAt: '2025-03-28T01:11:04.868Z', name: 'Electric', color: '#D63734', icon: 'https://dev-media.pin.works/Electric.svg', image: null, tenantId: DEFAULT_TENANT_ID },
  { id: '00000000-0000-4000-8000-000000000007', createdAt: '2025-03-28T01:11:11.214Z', name: 'Plumbing', color: '#008191', icon: 'https://dev-media.pin.works/Plumbing.svg', image: null, tenantId: DEFAULT_TENANT_ID },
  { id: '00000000-0000-4000-8000-000000000008', createdAt: '2025-03-28T01:11:20.090Z', name: 'Exterior Maintenance', color: '#43A047', icon: 'https://dev-media.pin.works/ExteriorMaintenance.svg', image: null, tenantId: DEFAULT_TENANT_ID },
  { id: '00000000-0000-4000-8000-000000000009', createdAt: '2025-03-28T01:10:18.647Z', name: 'HVAC', color: '#008191', icon: 'https://dev-media.pin.works/fan-solid.svg', image: null, tenantId: DEFAULT_TENANT_ID },
  { id: '00000000-0000-4000-8000-000000000010', createdAt: '2023-08-20T07:01:59.487Z', name: 'Housekeeping', color: '#008191', icon: 'https://dev-media.pin.works/Housekeeping.svg', image: null, tenantId: DEFAULT_TENANT_ID },
  { id: '00000000-0000-4000-8000-000000000011', createdAt: '2025-05-08T11:29:24.883Z', name: 'Water Park', color: '#6CC0BA', icon: 'https://dev-media.pin.works/WaterParck.svg', image: null, tenantId: DEFAULT_TENANT_ID },
  { id: '00000000-0000-4000-8000-000000000012', createdAt: '2025-05-10T10:52:56.368Z', name: 'Theme Park', color: '#D63734', icon: 'https://dev-media.pin.works/1692514812684-302904544-Attractions.svg', image: null, tenantId: DEFAULT_TENANT_ID },
  { id: '00000000-0000-4000-8000-000000000013', createdAt: '2025-05-10T10:54:26.769Z', name: 'Sesame Street ', color: '#fcd000', icon: 'https://dev-media.pin.works/SesameStreet%20.svg', image: null, tenantId: DEFAULT_TENANT_ID },
  { id: '00000000-0000-4000-8000-000000000014', createdAt: '2023-08-20T07:00:47.556Z', name: 'Attractions', color: '#D63734', icon: 'https://dev-media.pin.works/NewAtraction.svg', image: null, tenantId: DEFAULT_TENANT_ID },
  { id: '00000000-0000-4000-8000-000000000015', createdAt: '2025-05-10T11:02:49.033Z', name: 'Events', color: '#e74c3c', icon: 'https://dev-media.pin.works/Events.svg', image: null, tenantId: DEFAULT_TENANT_ID },
  { id: '00000000-0000-4000-8000-000000000016', createdAt: '2025-05-10T11:05:48.721Z', name: 'Parking', color: '#2ECC71', icon: 'https://dev-media.pin.works/Parking.svg', image: null, tenantId: DEFAULT_TENANT_ID },
  { id: '00000000-0000-4000-8000-000000000017', createdAt: '2025-05-10T11:06:09.926Z', name: 'Creative Visual', color: '#F39C12', icon: 'https://dev-media.pin.works/CreativeVisual.svg', image: null, tenantId: DEFAULT_TENANT_ID },
  { id: '00000000-0000-4000-8000-000000000018', createdAt: '2023-08-20T07:05:08.252Z', name: 'Tenant Services', color: '#43A047', icon: 'https://dev-media.pin.works/1692515067573-945333363-Retail.svg', image: null, tenantId: DEFAULT_TENANT_ID },
  { id: '00000000-0000-4000-8000-000000000019', createdAt: '2023-08-20T06:59:39.266Z', name: 'Guest Experience', color: '#AFB42B', icon: 'https://dev-media.pin.works/GuestExperience.svg', image: null, tenantId: DEFAULT_TENANT_ID },
  { id: '00000000-0000-4000-8000-000000000020', createdAt: '2025-05-10T11:06:31.333Z', name: 'Dispatch', color: '#9B59B6', icon: 'https://dev-media.pin.works/AV.svg', image: null, tenantId: DEFAULT_TENANT_ID }
];

// prettier-ignore
const manufacturers = [
  { id: '550e8400-e29b-41d4-a716-446655440001', name: 'Carrier', tenantId: DEFAULT_TENANT_ID },
  { id: '550e8400-e29b-41d4-a716-446655440002', name: 'Trane', tenantId: DEFAULT_TENANT_ID },
  { id: '550e8400-e29b-41d4-a716-446655440003', name: 'Lennox', tenantId: DEFAULT_TENANT_ID },
  { id: '550e8400-e29b-41d4-a716-446655440004', name: 'Rheem', tenantId: DEFAULT_TENANT_ID },
  { id: '550e8400-e29b-41d4-a716-446655440005', name: 'York', tenantId: DEFAULT_TENANT_ID },
  { id: '550e8400-e29b-41d4-a716-446655440006', name: 'Goodman', tenantId: DEFAULT_TENANT_ID },
  { id: '550e8400-e29b-41d4-a716-446655440007', name: 'American Standard', tenantId: DEFAULT_TENANT_ID },
  { id: '550e8400-e29b-41d4-a716-446655440008', name: 'Daikin', tenantId: DEFAULT_TENANT_ID },
  { id: '550e8400-e29b-41d4-a716-446655440009', name: 'Mitsubishi Electric', tenantId: DEFAULT_TENANT_ID },
  { id: '550e8400-e29b-41d4-a716-446655440010', name: 'LG', tenantId: DEFAULT_TENANT_ID },
  { id: '550e8400-e29b-41d4-a716-446655440011', name: 'Bosch', tenantId: DEFAULT_TENANT_ID },
  { id: '550e8400-e29b-41d4-a716-446655440012', name: 'Honeywell', tenantId: DEFAULT_TENANT_ID },
  { id: '550e8400-e29b-41d4-a716-446655440013', name: 'Johnson Controls', tenantId: DEFAULT_TENANT_ID },
  { id: '550e8400-e29b-41d4-a716-446655440014', name: 'Siemens', tenantId: DEFAULT_TENANT_ID },
  { id: '550e8400-e29b-41d4-a716-446655440015', name: 'General Electric', tenantId: DEFAULT_TENANT_ID }
];

// prettier-ignore
const equipmentTypes = [
  { id: '660e8400-e29b-41d4-a716-446655440001', name: 'HVAC Unit', description: 'Heating, ventilation, and air conditioning systems', tenantId: DEFAULT_TENANT_ID },
  { id: '660e8400-e29b-41d4-a716-446655440002', name: 'Chiller', description: 'Water cooling systems for large buildings', tenantId: DEFAULT_TENANT_ID },
  { id: '660e8400-e29b-41d4-a716-446655440003', name: 'Boiler', description: 'Steam or hot water heating systems', tenantId: DEFAULT_TENANT_ID },
  { id: '660e8400-e29b-41d4-a716-446655440004', name: 'Air Handler', description: 'Air circulation and conditioning equipment', tenantId: DEFAULT_TENANT_ID },
  { id: '660e8400-e29b-41d4-a716-446655440005', name: 'Cooling Tower', description: 'Heat rejection devices for water-cooled systems', tenantId: DEFAULT_TENANT_ID },
  { id: '660e8400-e29b-41d4-a716-446655440006', name: 'Pump', description: 'Fluid circulation equipment', tenantId: DEFAULT_TENANT_ID },
  { id: '660e8400-e29b-41d4-a716-446655440007', name: 'Generator', description: 'Backup power generation equipment', tenantId: DEFAULT_TENANT_ID },
  { id: '660e8400-e29b-41d4-a716-446655440008', name: 'Transformer', description: 'Electrical voltage conversion equipment', tenantId: DEFAULT_TENANT_ID },
  { id: '660e8400-e29b-41d4-a716-446655440009', name: 'Elevator', description: 'Vertical transportation systems', tenantId: DEFAULT_TENANT_ID },
  { id: '660e8400-e29b-41d4-a716-446655440010', name: 'Escalator', description: 'Moving stairway systems', tenantId: DEFAULT_TENANT_ID },
  { id: '660e8400-e29b-41d4-a716-446655440011', name: 'Fire Alarm Panel', description: 'Fire detection and alarm control systems', tenantId: DEFAULT_TENANT_ID },
  { id: '660e8400-e29b-41d4-a716-446655440012', name: 'Sprinkler System', description: 'Fire suppression water distribution', tenantId: DEFAULT_TENANT_ID },
  { id: '660e8400-e29b-41d4-a716-446655440013', name: 'Security Camera', description: 'Video surveillance equipment', tenantId: DEFAULT_TENANT_ID },
  { id: '660e8400-e29b-41d4-a716-446655440014', name: 'Access Control System', description: 'Electronic door and entry management', tenantId: DEFAULT_TENANT_ID },
  { id: '660e8400-e29b-41d4-a716-446655440015', name: 'Lighting Control', description: 'Automated lighting management systems', tenantId: DEFAULT_TENANT_ID }
];

// prettier-ignore
const inventoryCategories = [
  { id: '770e8400-e29b-41d4-a716-446655440001', name: 'HVAC', tenantId: DEFAULT_TENANT_ID },
  { id: '770e8400-e29b-41d4-a716-446655440002', name: 'Electrical', tenantId: DEFAULT_TENANT_ID },
  { id: '770e8400-e29b-41d4-a716-446655440003', name: 'Plumbing', tenantId: DEFAULT_TENANT_ID },
  { id: '770e8400-e29b-41d4-a716-446655440004', name: 'Safety', tenantId: DEFAULT_TENANT_ID },
  { id: '770e8400-e29b-41d4-a716-446655440005', name: 'Cleaning', tenantId: DEFAULT_TENANT_ID },
  { id: '770e8400-e29b-41d4-a716-446655440006', name: 'IT/Network', tenantId: DEFAULT_TENANT_ID },
  { id: '770e8400-e29b-41d4-a716-446655440007', name: 'Tools', tenantId: DEFAULT_TENANT_ID }
];

// prettier-ignore
const inventorySuppliers = [
  { id: '880e8400-e29b-41d4-a716-446655440001', name: 'Grainger', logo: null, tenantId: DEFAULT_TENANT_ID },
  { id: '880e8400-e29b-41d4-a716-446655440002', name: 'Fastenal', logo: null, tenantId: DEFAULT_TENANT_ID },
  { id: '880e8400-e29b-41d4-a716-446655440003', name: 'Home Depot Pro', logo: null, tenantId: DEFAULT_TENANT_ID },
  { id: '880e8400-e29b-41d4-a716-446655440004', name: 'Ferguson', logo: null, tenantId: DEFAULT_TENANT_ID },
  { id: '880e8400-e29b-41d4-a716-446655440005', name: 'Anixter', logo: null, tenantId: DEFAULT_TENANT_ID }
];

// prettier-ignore
const INVENTORY_ITEMS = [
  { name: 'HVAC Filter 20x20', internalId: 'INV-0001', quantityOnHand: 28, maxQuantityOnHand: 200, minThreshold: 15, unit: 'each', costPerUnit: '8.50', categoryId: inventoryCategories[0].id, supplierId: inventorySuppliers[0].id },
  { name: 'HVAC Belt B-55', internalId: 'INV-0002', quantityOnHand: 6, maxQuantityOnHand: 50, minThreshold: 10, unit: 'each', costPerUnit: '18.75', categoryId: inventoryCategories[0].id, supplierId: inventorySuppliers[1].id },
  { name: 'LED Tube 4ft', internalId: 'INV-0003', quantityOnHand: 120, maxQuantityOnHand: 500, minThreshold: 60, unit: 'each', costPerUnit: '4.25', categoryId: inventoryCategories[1].id, supplierId: inventorySuppliers[2].id },
  { name: 'Electrical Tape Roll', internalId: 'INV-0004', quantityOnHand: 40, maxQuantityOnHand: 200, minThreshold: 25, unit: 'roll', costPerUnit: '2.30', categoryId: inventoryCategories[1].id, supplierId: inventorySuppliers[1].id },
  { name: 'PVC Pipe 1in (10ft)', internalId: 'INV-0005', quantityOnHand: 18, maxQuantityOnHand: 120, minThreshold: 20, unit: 'each', costPerUnit: '6.40', categoryId: inventoryCategories[2].id, supplierId: inventorySuppliers[3].id },
  { name: 'Pipe Joint Compound', internalId: 'INV-0006', quantityOnHand: 14, maxQuantityOnHand: 60, minThreshold: 12, unit: 'each', costPerUnit: '5.10', categoryId: inventoryCategories[2].id, supplierId: inventorySuppliers[3].id },
  { name: 'Fire Extinguisher 10lb ABC', internalId: 'INV-0007', quantityOnHand: 9, maxQuantityOnHand: 40, minThreshold: 12, unit: 'each', costPerUnit: '58.00', categoryId: inventoryCategories[3].id, supplierId: inventorySuppliers[0].id },
  { name: 'Spill Kit - Large', internalId: 'INV-0008', quantityOnHand: 7, maxQuantityOnHand: 30, minThreshold: 10, unit: 'kit', costPerUnit: '42.00', categoryId: inventoryCategories[3].id, supplierId: inventorySuppliers[0].id },
  { name: 'Floor Cleaner Concentrate', internalId: 'INV-0009', quantityOnHand: 22, maxQuantityOnHand: 90, minThreshold: 20, unit: 'gallon', costPerUnit: '14.75', physicalLocation: 'Housekeeping Closet - Bay A', categoryId: inventoryCategories[4].id, supplierId: inventorySuppliers[2].id },
  { name: 'Microfiber Mop Head', internalId: 'INV-0010', quantityOnHand: 55, maxQuantityOnHand: 200, minThreshold: 40, unit: 'each', costPerUnit: '3.20', physicalLocation: 'Housekeeping Closet - Bay B', categoryId: inventoryCategories[4].id, supplierId: inventorySuppliers[2].id },
  { name: 'Cat6 Ethernet Cable 10ft', internalId: 'INV-0011', quantityOnHand: 16, maxQuantityOnHand: 150, minThreshold: 25, unit: 'each', costPerUnit: '6.95', physicalLocation: 'IT Storage - Bin 7', categoryId: inventoryCategories[5].id, supplierId: inventorySuppliers[4].id },
  { name: '12V Drill Battery', internalId: 'INV-0012', quantityOnHand: 11, maxQuantityOnHand: 40, minThreshold: 10, unit: 'each', costPerUnit: '29.50', physicalLocation: 'Tool Crib - Locker 3', categoryId: inventoryCategories[6].id, supplierId: inventorySuppliers[1].id }
];

// prettier-ignore
const users = [
  { id: '11111111-1111-4111-8111-111111111101', createdAt: '2024-03-13T07:40:10.122Z', firstName: 'USER', lastName: '1', email: 'u1@pin.com', phone: '12347890', roleId: ROLE_USER_ID, tenantId: DEFAULT_TENANT_ID },
  { id: '11111111-1111-4111-8111-111111111102', createdAt: '2023-09-07T09:17:26.193Z', firstName: 'MANAGER', lastName: '1', email: 'm1@pin.com', phone: '311134', roleId: ROLE_ADMIN_ID, tenantId: DEFAULT_TENANT_ID },
  { id: '11111111-1111-4111-8111-111111111103', createdAt: '2023-10-20T12:36:07.858Z', firstName: 'USER', lastName: '2', email: 'u2@pin.com', phone: '12343212', roleId: ROLE_USER_ID, tenantId: DEFAULT_TENANT_ID },
  { id: '11111111-1111-4111-8111-111111111104', createdAt: '2025-06-26T00:00:00.000Z', firstName: 'MANAGER', lastName: '2', email: 'm2@pin.com', phone: '311135', roleId: ROLE_ADMIN_ID, tenantId: DEFAULT_TENANT_ID },
  { id: '11111111-1111-4111-8111-111111111105', createdAt: '2025-06-26T00:00:00.000Z', firstName: 'MANAGER', lastName: '3', email: 'm3@pin.com', phone: '311136', roleId: ROLE_ADMIN_ID, tenantId: DEFAULT_TENANT_ID },
  { id: '11111111-1111-4111-8111-111111111106', createdAt: '2025-06-26T00:00:00.000Z', firstName: 'MANAGER', lastName: '4', email: 'm4@pin.com', phone: '311137', roleId: ROLE_ADMIN_ID, tenantId: DEFAULT_TENANT_ID },
  { id: '11111111-1111-4111-8111-111111111107', createdAt: '2025-06-26T00:00:00.000Z', firstName: 'System', lastName: '', email: 'systemad@pin.com', phone: '311138', roleId: ROLE_SYSTEM_ID, tenantId: DEFAULT_TENANT_ID },
  { id: '11111111-1111-4111-8111-111111111108', createdAt: '2025-06-26T00:00:00.000Z', firstName: 'USER', lastName: '3', email: 'u3@pin.com', phone: '12343213', roleId: ROLE_USER_ID, tenantId: DEFAULT_TENANT_ID },
  { id: '11111111-1111-4111-8111-111111111109', createdAt: '2025-06-26T00:00:00.000Z', firstName: 'USER', lastName: '4', email: 'u4@pin.com', phone: '12343214', roleId: ROLE_ADMIN_ID, tenantId: DEFAULT_TENANT_ID },
  { id: '11111111-1111-4111-8111-111111111110', createdAt: '2025-06-26T00:00:00.000Z', firstName: 'MANAGER', lastName: '5', email: 'm5@pin.com', phone: '311139', roleId: ROLE_MANAGER_ID, tenantId: DEFAULT_TENANT_ID },
];

// prettier-ignore
const userDepartmentMappings: { userId: string; departmentId: string }[] = [
  { userId: '11111111-1111-4111-8111-111111111101', departmentId: '00000000-0000-4000-8000-000000000001' },
  { userId: '11111111-1111-4111-8111-111111111102', departmentId: '00000000-0000-4000-8000-000000000001' },
  { userId: '11111111-1111-4111-8111-111111111103', departmentId: '00000000-0000-4000-8000-000000000003' },
  { userId: '11111111-1111-4111-8111-111111111104', departmentId: '00000000-0000-4000-8000-000000000002' },
  { userId: '11111111-1111-4111-8111-111111111105', departmentId: '00000000-0000-4000-8000-000000000005' },
  { userId: '11111111-1111-4111-8111-111111111106', departmentId: '00000000-0000-4000-8000-000000000008' },
  { userId: '11111111-1111-4111-8111-111111111107', departmentId: '00000000-0000-4000-8000-000000000008' },
  { userId: '11111111-1111-4111-8111-111111111108', departmentId: '00000000-0000-4000-8000-000000000003' },
  { userId: '11111111-1111-4111-8111-111111111109', departmentId: '00000000-0000-4000-8000-000000000004' },
  { userId: '11111111-1111-4111-8111-111111111110', departmentId: '00000000-0000-4000-8000-000000000014' },
];

// prettier-ignore
const EQUIPMENT_NAMES = [
  'HVAC Unit A1', 'HVAC Unit B2', 'Chiller System 1', 'Boiler Room A', 'Air Handler North',
  'Cooling Tower East', 'Water Pump Main', 'Backup Generator 1', 'Transformer T1', 'Elevator 1',
  'Escalator West', 'Fire Panel Main', 'Sprinkler Zone A', 'Security Cam 101', 'Access Control Main',
  'Lighting Control Hub', 'HVAC Rooftop Unit', 'Emergency Generator 2', 'Elevator 2', 'Elevator 3'
];

// prettier-ignore
const PROVIDED_LOCATIONS = [
  { lat: 40.805691916522, lng: -74.07089369412387, levelId: 'f_6567df86336d686611dd9a6b' },
  { lat: 40.80574051091689, lng: -74.0717808592532, levelId: 'f_65693dfab72873e8fee1d8f5' },
  { lat: 40.80593290751819, lng: -74.07083484468981, levelId: 'f_6567df86336d686611dd9a6b' },
  { lat: 40.80604705627409, lng: -74.07285366031738, levelId: 'f_65693dfab72873e8fee1d8f5' },
  { lat: 40.80631454764928, lng: -74.07164303709911, levelId: 'f_6567df86336d686611dd9a6b' },
  { lat: 40.8064303553897, lng: -74.070153918472, levelId: 'f_6567df86336d686611dd9a6b' },
  { lat: 40.80655847364148, lng: -74.07096098629493, levelId: 'f_6567df86336d686611dd9a6b' },
  { lat: 40.8066271140993, lng: -74.07057512947964, levelId: 'f_6567df86336d686611dd9a6b' },
  { lat: 40.806764741640876, lng: -74.07010281724402, levelId: 'f_6567df86336d686611dd9a6b' },
  { lat: 40.806820635120545, lng: -74.0708198853583, levelId: 'f_6567df86336d686611dd9a6b' },
  { lat: 40.80691204895505, lng: -74.07134086905069, levelId: 'f_6567df86336d686611dd9a6b' },
  { lat: 40.8069184099679, lng: -74.068919941046, levelId: 'f_6567df86336d686611dd9a6b' },
  { lat: 40.80691896336548, lng: -74.07014358570721, levelId: 'f_65693dfab72873e8fee1d8f5' },
  { lat: 40.80692142820428, lng: -74.06888866569749, levelId: 'f_6567df86336d686611dd9a6b' },
  { lat: 40.80694855513838, lng: -74.07062241246996, levelId: 'f_6567df86336d686611dd9a6b' },
  { lat: 40.80695188204648, lng: -74.06904266116533, levelId: 'f_6567df86336d686611dd9a6b' },
  { lat: 40.80704537240728, lng: -74.07080779700293, levelId: 'f_65693dfab72873e8fee1d8f5' },
  { lat: 40.80705721167975, lng: -74.0685158164165, levelId: 'f_6567df86336d686611dd9a6b' },
  { lat: 40.807086671124814, lng: -74.06846776142152, levelId: 'f_6567df86336d686611dd9a6b' },
  { lat: 40.80709200809081, lng: -74.06910877859397, levelId: 'f_6567df86336d686611dd9a6b' },
  { lat: 40.80710008034633, lng: -74.06879588178244, levelId: 'f_65693dfab72873e8fee1d8f5' },
  { lat: 40.80712617944578, lng: -74.06998562472329, levelId: 'f_6567e023735643aec81264eb' },
  { lat: 40.807129641883925, lng: -74.07014511148398, levelId: 'f_6567df86336d686611dd9a6b' },
  { lat: 40.807140730659064, lng: -74.06845632778806, levelId: 'f_6567e048b72873e8fee1d4bf' },
  { lat: 40.80715364474598, lng: -74.06992013843434, levelId: 'f_65693dfab72873e8fee1d8f5' },
  { lat: 40.80715799477886, lng: -74.07051337442661, levelId: 'f_6567df86336d686611dd9a6b' },
  { lat: 40.80716620178003, lng: -74.070124771933, levelId: 'f_6567e023735643aec81264eb' },
  { lat: 40.80718328820065, lng: -74.06998627560763, levelId: 'f_65693dfab72873e8fee1d8f5' },
  { lat: 40.80718531552705, lng: -74.06926560964203, levelId: 'f_6567df86336d686611dd9a6b' },
  { lat: 40.80720962387599, lng: -74.07005996661127, levelId: 'f_6567e048b72873e8fee1d4bf' },
  { lat: 40.80722302450877, lng: -74.07007902107152, levelId: 'f_6567e023735643aec81264eb' },
  { lat: 40.807233398141406, lng: -74.07025745934881, levelId: 'f_65693dfab72873e8fee1d8f5' },
  { lat: 40.80724129322366, lng: -74.06864984986116, levelId: 'f_6567df86336d686611dd9a6b' },
  { lat: 40.80724280464136, lng: -74.06828454713951, levelId: 'f_6567e048b72873e8fee1d4bf' },
  { lat: 40.80724809752732, lng: -74.07002453015207, levelId: 'f_6567e023735643aec81264eb' },
  { lat: 40.80725530924271, lng: -74.06828681250956, levelId: 'f_65693dfab72873e8fee1d8f5' },
  { lat: 40.807277458665084, lng: -74.07031143963502, levelId: 'f_6567df86336d686611dd9a6b' },
  { lat: 40.80728295441438, lng: -74.06996316825787, levelId: 'f_6567e048b72873e8fee1d4bf' },
  { lat: 40.807319775421206, lng: -74.06887917146922, levelId: 'f_6567e023735643aec81264eb' }
];

// prettier-ignore
const DEPARTMENTS_LIST = departments.map(d => d.id);
const USERS_LIST = users.map((e) => e.id);

function getRandomElement<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function generatePin(index: number, location: any) {
  const now = new Date();
  const createdAt = new Date(
    now.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000,
  );

  // prettier-ignore
  const titles = ['Equipment Malfunction', 'Maintenance Required', 'Safety Inspection', 'Cleaning Service', 'Access Issue', 'Temperature Control', 'Lighting Problem', 'Security Alert', 'Customer Complaint', 'Inventory Check', 'Staff Request', 'Emergency Repair', 'Routine Check', 'System Update', 'Delivery Issue'];
  // prettier-ignore
  const descriptions = ['Requires immediate attention', 'Scheduled maintenance task', 'Customer reported issue', 'System generated alert', 'Routine inspection needed', 'Follow-up from previous incident', 'Preventive maintenance', 'Staff observation', 'Automated detection', 'Quality control check'];

  // 0% complete, 45% in progress, 55% todo
  const rand = Math.random();
  let status;
  if (rand < 0.45) {
    status = PinStatus.IN_PROGRESS;
  } else {
    status = PinStatus.TODO;
  }
  const isUrgent = Math.random() > 0.8;

  const department = getRandomElement(DEPARTMENTS_LIST);
  const reporter = getRandomElement(USERS_LIST);

  return {
    id: uuidv4(),
    createdAt: createdAt.toISOString(),
    urgent: isUrgent,
    title: `${getRandomElement(titles)} ${index + 1}`,
    coordinates: `${location.lat},${location.lng}`,
    description: getRandomElement(descriptions),
    reportedById: reporter,
    departmentId: department,
    levelId: location.levelId,
    dueDateTime: isUrgent
      ? new Date(createdAt.getTime() + 24 * 60 * 60 * 1000).toISOString()
      : null,
    isPrivate: false,
    assigneeId: null,
    status: status,
    tenantId: DEFAULT_TENANT_ID,
  };
}

function generateEquipment(
  index: number,
  location: any,
  dbLocationId?: string,
) {
  const now = new Date();
  const createdAt = new Date(
    now.getTime() - Math.random() * 180 * 24 * 60 * 60 * 1000, // Random date within last 6 months
  );

  const equipmentTypeIds = equipmentTypes.map((et) => et.id);
  const manufacturerIds = manufacturers.map((m) => m.id);
  const conditions: Array<"EXCELLENT" | "GOOD" | "POOR" | "OUT_OF_SERVICE"> = [
    "EXCELLENT",
    "GOOD",
    "POOR",
    "OUT_OF_SERVICE",
  ];

  const installDate = new Date(
    now.getTime() - Math.random() * 365 * 5 * 24 * 60 * 60 * 1000, // 0-5 years ago
  );
  const endOfLifeDate = new Date(
    installDate.getTime() +
      (10 + Math.random() * 10) * 365 * 24 * 60 * 60 * 1000, // 10-20 years after install
  );

  return {
    data: {
      id: uuidv4(),
      name: EQUIPMENT_NAMES[index],
      equipmentTypeId: getRandomElement(equipmentTypeIds),
      serialNumber: `SN-${Math.random()
        .toString(36)
        .substring(2, 10)
        .toUpperCase()}`,
      manufacturerId: getRandomElement(manufacturerIds),
      installDate: installDate.toISOString(),
      endOfLifeDate: endOfLifeDate.toISOString(),
      condition: getRandomElement(conditions),
      coordinates: `${location.lat},${location.lng}`,
      levelId: location.levelId,
      locationId: dbLocationId || null,
      createdById: getRandomElement(USERS_LIST),
      createdAt: createdAt.toISOString(),
      tenantId: DEFAULT_TENANT_ID,
    },
    departmentId: getRandomElement(DEPARTMENTS_LIST),
  };
}

async function clearStreamChatChannels() {
  const { STREAM_API_KEY, STREAM_API_SECRET } = process.env;

  if (!STREAM_API_KEY || !STREAM_API_SECRET) {
    console.log(
      "⏭️  Skipping Stream Chat cleanup (credentials not configured)",
    );
    return;
  }

  console.log("🧹 Clearing Stream Chat channels...");
  try {
    const client = StreamChat.getInstance(STREAM_API_KEY, STREAM_API_SECRET);
    let totalDeleted = 0;

    while (true) {
      const channels = await client.queryChannels({}, {}, { limit: 30 });
      if (channels.length === 0) break;

      for (const channel of channels) {
        await channel.delete();
        totalDeleted++;
        if (totalDeleted % 50 === 0) {
          await new Promise((r) => setTimeout(r, 1000));
        }
      }
    }

    console.log(`✅ Deleted ${totalDeleted} Stream Chat channels`);
  } catch (error) {
    console.log("⚠️  Could not clear Stream Chat channels:", error);
  }
}

async function grantAppUserPermissions() {
  const isLocal =
    process.env.DATABASE_URL?.includes("localhost") ||
    process.env.DATABASE_URL?.includes("127.0.0.1");

  if (!isLocal) {
    console.log("⏭️  Skipping permission grants (not local environment)");
    return;
  }

  console.log("🔐 Granting permissions to pin_app user...");
  try {
    await prisma.$executeRawUnsafe(`GRANT USAGE ON SCHEMA public TO pin_app`);
    await prisma.$executeRawUnsafe(
      `GRANT ALL ON ALL TABLES IN SCHEMA public TO pin_app`,
    );
    await prisma.$executeRawUnsafe(
      `GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO pin_app`,
    );
    await prisma.$executeRawUnsafe(
      `ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO pin_app`,
    );
    await prisma.$executeRawUnsafe(
      `ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO pin_app`,
    );
    console.log("✅ Permissions granted to pin_app");
  } catch (_error) {
    console.log("⚠️  Could not grant permissions (pin_app user may not exist)");
  }
}

async function main() {
  await clearStreamChatChannels();
  await grantAppUserPermissions();

  const hashedPassword = await argon2.hash(SEED_PASSWORD);

  console.log("🌱 Creating default tenant...");
  await prisma.tenant.upsert({
    where: { id: DEFAULT_TENANT_ID },
    update: {},
    create: defaultTenant,
  });

  console.log("🌱 Creating tenant 2 (for isolation tests)...");
  await prisma.tenant.upsert({
    where: { id: TENANT2_ID },
    update: {},
    create: tenant2,
  });
  await prisma.department.upsert({
    where: { id: tenant2Department.id },
    update: {},
    create: tenant2Department,
  });
  await prisma.role.upsert({
    where: { id: ROLE_T2_ADMIN_ID },
    update: {},
    create: seedRoles.find((r) => r.id === ROLE_T2_ADMIN_ID)!,
  });
  await prisma.user.upsert({
    where: { id: tenant2User.id },
    update: {},
    create: tenant2User,
  });
  await prisma.user.update({
    where: { id: tenant2User.id },
    data: { departments: { connect: { id: tenant2Department.id } } },
  });
  await prisma.userCredentials.upsert({
    where: { userId: tenant2User.id },
    update: {},
    create: {
      userId: tenant2User.id,
      tenantId: TENANT2_ID,
      password: hashedPassword,
    },
  });
  await prisma.pin.upsert({
    where: { id: "22222222-2222-4222-8222-222222222301" },
    update: {},
    create: {
      id: "22222222-2222-4222-8222-222222222301",
      title: "T2 Pin - Should Not Leak",
      description: "This pin belongs to tenant 2",
      coordinates: "40.7128,-74.0060",
      levelId: "f_6567df86336d686611dd9a6b",
      departmentId: tenant2Department.id,
      reportedById: tenant2User.id,
      status: PinStatus.TODO,
      urgent: false,
      isPrivate: false,
      tenantId: TENANT2_ID,
    },
  });

  console.log("🌱 Seeding tenant levels...");
  await prisma.tenantLevel.createMany({ data: tenantLevels });

  console.log("🌍 Syncing locations from Mappedin...");
  try {
    const tenant = await prisma.tenant.findUniqueOrThrow({
      where: { id: DEFAULT_TENANT_ID },
    });
    const syncResult = await runWithTenant(tenant, syncSeedTenantLocations);
    console.log(
      `✅ Location sync complete: ${syncResult.created} created, ${syncResult.updated} updated\n`,
    );
  } catch (error) {
    console.error("⚠️ Location sync failed:", error);
    console.log("   Continuing with seed without locations...\n");
  }

  console.log("🌱 Seeding departments...");
  await prisma.department.createMany({ data: departments });

  console.log("🌱 Seeding manufacturers...");
  await prisma.manufacturer.createMany({ data: manufacturers });

  console.log("🌱 Seeding equipment types...");
  await prisma.equipmentType.createMany({ data: equipmentTypes });

  console.log("🌱 Seeding inventory categories...");
  await prisma.inventoryCategory.createMany({ data: inventoryCategories });

  console.log("🌱 Seeding inventory suppliers...");
  await prisma.inventorySupplier.createMany({ data: inventorySuppliers });

  console.log("🌱 Seeding roles...");
  await prisma.role.createMany({ data: seedRoles, skipDuplicates: true });

  console.log("🌱 Seeding users...");
  await prisma.user.createMany({ data: users });

  console.log("🌱 Creating user credentials...");
  const credentialsData = users.map((u) => ({
    userId: u.id,
    tenantId: u.tenantId,
    password: hashedPassword,
  }));
  await prisma.userCredentials.createMany({ data: credentialsData });

  console.log("🌱 Setting up user department memberships...");
  const allUserDeptPairs: { userId: string; departmentId: string }[] = [
    ...userDepartmentMappings,
    // MANAGER 1 belongs to all departments
    ...departments
      .filter((dept) => dept.id !== "00000000-0000-4000-8000-000000000001")
      .map((dept) => ({
        userId: "11111111-1111-4111-8111-111111111102",
        departmentId: dept.id,
      })),
    // MANAGER 2 also belongs to IT, Maintenance
    {
      userId: "11111111-1111-4111-8111-111111111104",
      departmentId: "00000000-0000-4000-8000-000000000003",
    },
    {
      userId: "11111111-1111-4111-8111-111111111104",
      departmentId: "00000000-0000-4000-8000-000000000004",
    },
    // MANAGER 3 also belongs to Electric, Plumbing
    {
      userId: "11111111-1111-4111-8111-111111111105",
      departmentId: "00000000-0000-4000-8000-000000000006",
    },
    {
      userId: "11111111-1111-4111-8111-111111111105",
      departmentId: "00000000-0000-4000-8000-000000000007",
    },
    // MANAGER 4 also belongs to HVAC, Housekeeping
    {
      userId: "11111111-1111-4111-8111-111111111106",
      departmentId: "00000000-0000-4000-8000-000000000009",
    },
    {
      userId: "11111111-1111-4111-8111-111111111106",
      departmentId: "00000000-0000-4000-8000-000000000010",
    },
  ];

  const userDeptMap = new Map<string, string[]>();
  for (const { userId, departmentId } of allUserDeptPairs) {
    if (!userDeptMap.has(userId)) userDeptMap.set(userId, []);
    userDeptMap.get(userId)!.push(departmentId);
  }

  for (const [userId, deptIds] of userDeptMap) {
    await prisma.user.update({
      where: { id: userId },
      data: { departments: { connect: deptIds.map((id) => ({ id })) } },
    });
  }

  console.log("🌱 Generating and seeding equipment...");
  const dbLocations = await prisma.locations.findMany();

  if (dbLocations.length === 0) {
    console.log(
      '⚠️ No locations found - equipment will be created without location references (showing as "Unspecified").',
    );
  }

  const equipmentRows = EQUIPMENT_NAMES.map((_, index) => {
    const randomLocation = getRandomElement(PROVIDED_LOCATIONS);
    const dbLocation =
      dbLocations.length > 0 ? getRandomElement(dbLocations) : null;
    return generateEquipment(index, randomLocation, dbLocation?.id);
  });
  await prisma.equipment.createMany({
    data: equipmentRows.map((row) => row.data),
  });
  // Hook up the implicit M2M now that the equipment rows exist. createMany
  // can't write through a relation, so we backfill the join with raw SQL.
  await Promise.all(
    equipmentRows.map(
      (row) =>
        prisma.$executeRaw`INSERT INTO "_DepartmentToEquipment" ("A", "B") VALUES (${row.departmentId}, ${row.data.id}) ON CONFLICT DO NOTHING`,
    ),
  );

  console.log("🌱 Seeding inventory items...");
  const equipmentRecords = await prisma.equipment.findMany();
  const inventoryData = INVENTORY_ITEMS.map((item) => {
    const randomLocation = getRandomElement(PROVIDED_LOCATIONS);
    const dbLocation =
      dbLocations.length > 0 ? getRandomElement(dbLocations) : null;
    const equipment =
      equipmentRecords.length > 0 && Math.random() > 0.6
        ? getRandomElement(equipmentRecords)
        : null;

    return {
      id: uuidv4(),
      name: item.name,
      internalId: item.internalId,
      quantityOnHand: item.quantityOnHand,
      maxQuantityOnHand: item.maxQuantityOnHand,
      minThreshold: item.minThreshold,
      unit: item.unit,
      costPerUnit: item.costPerUnit,
      coordinates: `${randomLocation.lat},${randomLocation.lng}`,
      levelId: randomLocation.levelId,
      departmentId: getRandomElement(DEPARTMENTS_LIST),
      categoryId: item.categoryId,
      supplierId: item.supplierId,
      physicalLocation: "",
      equipmentId: equipment?.id ?? null,
      locationId: dbLocation?.id ?? null,
      tenantId: DEFAULT_TENANT_ID,
      createdById: getRandomElement(USERS_LIST),
    };
  });
  await prisma.inventory.createMany({ data: inventoryData });

  console.log("🌱 Generating and seeding pins...");
  const pins = PROVIDED_LOCATIONS.map((location, index) =>
    generatePin(index, location),
  );
  await prisma.pin.createMany({ data: pins });

  console.log("🌱 Seeding recurring pins with multiple instances...");
  await seedRecurringPins();

  console.log(
    `✅ Done seeding! Created ${equipmentRows.length} equipment (${dbLocations.length} locations available) and ${pins.length} pins across 5 levels.`,
  );
}

async function seedRecurringPins() {
  const now = new Date();
  const location = PROVIDED_LOCATIONS[0];

  // ========== RECURRING PIN SERIES 1: Daily HVAC Check (4 instances) ==========
  const recurrence1Id = uuidv4();

  // Create the recurrence record (no parent pin needed)
  await prisma.pinRecurrence.create({
    data: {
      id: recurrence1Id,
      frequency: RecurrenceFrequency.DAILY,
      timeOfDay: "09:00",
      startDateTime: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000), // Started 7 days ago
      nextOccurrence: new Date(now.getTime() + 24 * 60 * 60 * 1000), // Tomorrow
      timezone: "America/New_York",
      active: true,
      title: "Daily HVAC Filter Check",
      description: "Check and replace HVAC filters as needed",
      departmentId: DEPARTMENTS_LIST[0],
      reportedById: USERS_LIST[0],
      urgent: false,
      tenantId: DEFAULT_TENANT_ID,
    },
  });

  // Create 4 child instances with different statuses
  const instance1Statuses = [
    { status: PinStatus.COMPLETE, daysAgo: 3 },
    { status: PinStatus.COMPLETE, daysAgo: 2 },
    { status: PinStatus.IN_PROGRESS, daysAgo: 1 },
    { status: PinStatus.TODO, daysAgo: 0 },
  ];

  for (const inst of instance1Statuses) {
    const instanceDate = new Date(
      now.getTime() - inst.daysAgo * 24 * 60 * 60 * 1000,
    );
    const pin = await prisma.pin.create({
      data: {
        title: "Daily HVAC Filter Check",
        description: "Check and replace HVAC filters as needed",
        coordinates: `${location.lat},${location.lng}`,
        levelId: location.levelId,
        departmentId: DEPARTMENTS_LIST[0],
        reportedById: USERS_LIST[0],
        status: inst.status,
        urgent: false,
        isPrivate: false,
        dueDateTime: instanceDate,
        recurrenceId: recurrence1Id,
        tenantId: DEFAULT_TENANT_ID,
      },
    });

    // Add completion for completed instances
    if (inst.status === PinStatus.COMPLETE) {
      await prisma.pinCompletion.create({
        data: {
          pinId: pin.id,
          completedById: USERS_LIST[0],
          completedAt: instanceDate,
          tenantId: DEFAULT_TENANT_ID,
        },
      });
    }
  }

  // ========== RECURRING PIN SERIES 2: Weekly Security Patrol (3 instances) ==========
  const recurrence2Id = uuidv4();
  const location2 = PROVIDED_LOCATIONS[5];

  await prisma.pinRecurrence.create({
    data: {
      id: recurrence2Id,
      frequency: RecurrenceFrequency.WEEKLY,
      dayOfWeek: "1", // Monday
      timeOfDay: "08:00",
      startDateTime: new Date(now.getTime() - 21 * 24 * 60 * 60 * 1000), // Started 3 weeks ago
      nextOccurrence: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000), // Next week
      timezone: "America/New_York",
      active: true,
      title: "Weekly Security Patrol - North Wing",
      description: "Conduct full security patrol of north wing areas",
      departmentId: departments[4].id,
      reportedById: USERS_LIST[1],
      urgent: false,
      tenantId: DEFAULT_TENANT_ID,
    },
  });

  const instance2Statuses = [
    { status: PinStatus.COMPLETE, daysAgo: 14 },
    { status: PinStatus.COMPLETE, daysAgo: 7 },
    { status: PinStatus.TODO, daysAgo: 0 },
  ];

  for (const inst of instance2Statuses) {
    const instanceDate = new Date(
      now.getTime() - inst.daysAgo * 24 * 60 * 60 * 1000,
    );
    const pin = await prisma.pin.create({
      data: {
        title: "Weekly Security Patrol - North Wing",
        description: "Conduct full security patrol of north wing areas",
        coordinates: `${location2.lat},${location2.lng}`,
        levelId: location2.levelId,
        departmentId: departments[4].id,
        reportedById: USERS_LIST[1],
        status: inst.status,
        urgent: false,
        isPrivate: false,
        dueDateTime: instanceDate,
        recurrenceId: recurrence2Id,
        tenantId: DEFAULT_TENANT_ID,
      },
    });

    if (inst.status === PinStatus.COMPLETE) {
      await prisma.pinCompletion.create({
        data: {
          pinId: pin.id,
          completedById: USERS_LIST[1],
          completedAt: instanceDate,
          tenantId: DEFAULT_TENANT_ID,
        },
      });
    }
  }

  // ========== RECURRING PIN SERIES 3: Monthly Fire Extinguisher Inspection (4 instances) ==========
  const recurrence3Id = uuidv4();
  const location3 = PROVIDED_LOCATIONS[10];

  await prisma.pinRecurrence.create({
    data: {
      id: recurrence3Id,
      frequency: RecurrenceFrequency.MONTHLY,
      timeOfDay: "10:00",
      startDateTime: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000), // Started 3 months ago
      nextOccurrence: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000), // Next month
      timezone: "America/New_York",
      active: true,
      title: "Monthly Fire Extinguisher Inspection",
      description: "Inspect all fire extinguishers and update tags",
      departmentId: departments[3].id,
      reportedById: USERS_LIST[2],
      urgent: true,
      tenantId: DEFAULT_TENANT_ID,
    },
  });

  const instance3Statuses = [
    { status: PinStatus.COMPLETE, daysAgo: 60 },
    { status: PinStatus.COMPLETE, daysAgo: 30 },
    { status: PinStatus.IN_PROGRESS, daysAgo: 2 },
    { status: PinStatus.TODO, daysAgo: 0 },
  ];

  for (const inst of instance3Statuses) {
    const instanceDate = new Date(
      now.getTime() - inst.daysAgo * 24 * 60 * 60 * 1000,
    );
    const pin = await prisma.pin.create({
      data: {
        title: "Monthly Fire Extinguisher Inspection",
        description: "Inspect all fire extinguishers and update tags",
        coordinates: `${location3.lat},${location3.lng}`,
        levelId: location3.levelId,
        departmentId: departments[3].id,
        reportedById: USERS_LIST[2],
        status: inst.status,
        urgent: true,
        isPrivate: false,
        dueDateTime: instanceDate,
        recurrenceId: recurrence3Id,
        tenantId: DEFAULT_TENANT_ID,
      },
    });

    if (inst.status === PinStatus.COMPLETE) {
      await prisma.pinCompletion.create({
        data: {
          pinId: pin.id,
          completedById: USERS_LIST[2],
          completedAt: instanceDate,
          tenantId: DEFAULT_TENANT_ID,
        },
      });
    }
  }

  // ========== RECURRING PIN SERIES 4: Daily Equipment Check (65 instances for pagination testing) ==========
  const recurrence4Id = uuidv4();
  const location4 = PROVIDED_LOCATIONS[15];

  await prisma.pinRecurrence.create({
    data: {
      id: recurrence4Id,
      frequency: RecurrenceFrequency.DAILY,
      timeOfDay: "07:00",
      startDateTime: new Date(now.getTime() - 70 * 24 * 60 * 60 * 1000),
      nextOccurrence: new Date(now.getTime() + 24 * 60 * 60 * 1000),
      timezone: "America/New_York",
      active: true,
      title: "Daily Equipment Inspection",
      description: "Routine daily inspection of critical equipment",
      departmentId: departments[3].id,
      reportedById: USERS_LIST[0],
      urgent: false,
      tenantId: DEFAULT_TENANT_ID,
    },
  });

  for (let i = 0; i < 65; i++) {
    let status: PinStatus;
    let dueDate: Date;

    if (i < 19) {
      status = PinStatus.COMPLETE;
      dueDate = new Date(now.getTime() - (65 - i) * 24 * 60 * 60 * 1000);
    } else if (i < 43) {
      status = i % 2 === 0 ? PinStatus.TODO : PinStatus.IN_PROGRESS;
      dueDate = new Date(now.getTime() - (43 - i) * 24 * 60 * 60 * 1000);
    } else {
      status = i % 2 === 0 ? PinStatus.TODO : PinStatus.IN_PROGRESS;
      dueDate = new Date(now.getTime() + (i - 43) * 24 * 60 * 60 * 1000);
    }

    const pin = await prisma.pin.create({
      data: {
        title: "Daily Equipment Inspection",
        description: "Routine daily inspection of critical equipment",
        coordinates: `${location4.lat},${location4.lng}`,
        levelId: location4.levelId,
        departmentId: departments[3].id,
        reportedById: USERS_LIST[0],
        status,
        urgent: false,
        isPrivate: false,
        dueDateTime: dueDate,
        recurrenceId: recurrence4Id,
        tenantId: DEFAULT_TENANT_ID,
      },
    });

    if (status === PinStatus.COMPLETE) {
      await prisma.pinCompletion.create({
        data: {
          pinId: pin.id,
          completedById: USERS_LIST[0],
          completedAt: dueDate,
          tenantId: DEFAULT_TENANT_ID,
        },
      });
    }
  }

  console.log(
    "✅ Created 4 recurring pin series with 76 total instances (including 65-instance series for pagination testing)",
  );
}

main()
  .then(async () => {
    console.log("✅ Seed finished successfully");
    await prisma.$disconnect();
    process.exit(0);
  })
  .catch(async (e) => {
    console.error("❌ Seed error:", e);
    await prisma.$disconnect();
    process.exit(1);
  });
