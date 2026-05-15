"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import type { InventoryCategory } from "@pin/contracts/entities";
import { Package, Search, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useInventoryCategories } from "./hooks/use-inventory";

interface CategorySelectorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (category: InventoryCategory | null) => void;
  currentCategoryId?: string | null;
}

export function CategorySelectorDialog({
  open,
  onOpenChange,
  onSelect,
  currentCategoryId,
}: CategorySelectorDialogProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const { data: categories = [], isLoading } = useInventoryCategories();

  useEffect(() => {
    if (!open) {
      setTimeout(() => setSearchTerm(""), 0);
    }
  }, [open]);

  const filteredCategories = useMemo(() => {
    if (!searchTerm) return categories;
    const query = searchTerm.toLowerCase();
    return categories.filter((cat) => cat.name.toLowerCase().includes(query));
  }, [categories, searchTerm]);

  const handleSelect = (category: InventoryCategory) => {
    onSelect(category);
    onOpenChange(false);
  };

  const handleClear = () => {
    onSelect(null);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 max-h-[85vh] flex flex-col">
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle>Select Category</DialogTitle>
          <DialogDescription>
            Choose a category or clear to leave unassigned.
          </DialogDescription>
        </DialogHeader>

        <div className="px-6 py-3 shrink-0 space-y-2">
          <div className="flex items-center border rounded-md px-3">
            <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
            <Input
              placeholder="Search categories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="border-0 focus-visible:ring-0 px-0"
              autoFocus
            />
          </div>
          {currentCategoryId && (
            <Button
              type="button"
              variant="outline"
              onClick={handleClear}
              className="w-full"
            >
              <X className="w-4 h-4 mr-2" />
              Clear Selection
            </Button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-6 pb-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Spinner className="h-6 w-6" />
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Package className="h-12 w-12 text-muted-foreground/70 mb-3" />
              <p className="text-sm text-muted-foreground">
                {searchTerm ? "No categories found" : "No categories available"}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredCategories.map((category) => {
                const isSelected = category.id === currentCategoryId;
                return (
                  <button
                    key={category.id}
                    onClick={() => handleSelect(category)}
                    className={`w-full text-left p-4 rounded-lg border-2 transition-all hover:shadow-md ${
                      isSelected
                        ? "border-green-500 bg-green-500/10"
                        : "border-border hover:border-border"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-green-600">
                        <Package className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-foreground">
                          {category.name}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
