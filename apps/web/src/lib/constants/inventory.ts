import type { Inventory } from "@pin/contracts/entities";
import type { InventoryStockStatus } from "@pin/contracts/inventory";

export const INVENTORY_STOCK_STATUS_COLORS: Record<
  InventoryStockStatus,
  string
> = {
  inStock:
    "bg-green-500/15 text-green-700 dark:text-green-300 border-green-500/30",
  lowStock:
    "bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/30",
  outOfStock: "bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30",
  overstocked:
    "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30",
};

export const STOCK_STATUS_LABELS: Record<InventoryStockStatus, string> = {
  inStock: "In Stock",
  lowStock: "Low Stock",
  outOfStock: "Out of Stock",
  overstocked: "Overstocked",
};

export function getStockStatus(inventory: Inventory): InventoryStockStatus {
  const qty = inventory.quantityOnHand ?? 0;
  const min = inventory.minThreshold ?? 0;
  const max = inventory.maxQuantityOnHand ?? Infinity;

  if (qty <= 0) return "outOfStock";
  if (min > 0 && qty <= min) return "lowStock";
  if (max < Infinity && qty > max) return "overstocked";
  return "inStock";
}
