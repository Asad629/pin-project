export const inventoryStockStatusValues = [
  "inStock",
  "lowStock",
  "outOfStock",
  "overstocked",
] as const;

export type InventoryStockStatusValue =
  (typeof inventoryStockStatusValues)[number];
