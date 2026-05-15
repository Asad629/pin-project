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
import type { Manufacturer } from "@pin/contracts/entities";
import { Building2, Search, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { useManufacturers } from "./hooks/use-equipment";

interface ManufacturerSelectorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (manufacturer: Manufacturer | null) => void;
  currentManufacturerId?: string | null;
}

export function ManufacturerSelectorDialog({
  open,
  onOpenChange,
  onSelect,
  currentManufacturerId,
}: ManufacturerSelectorDialogProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const { data: manufacturers = [], isLoading } = useManufacturers();

  useEffect(() => {
    if (!open) {
      setTimeout(() => setSearchTerm(""), 0);
    }
  }, [open]);

  const filteredManufacturers = useMemo(() => {
    if (!searchTerm) return manufacturers;
    const query = searchTerm.toLowerCase();
    return manufacturers.filter((manufacturer) =>
      manufacturer.name.toLowerCase().includes(query),
    );
  }, [manufacturers, searchTerm]);

  const handleSelect = (manufacturer: Manufacturer) => {
    onSelect(manufacturer);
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
          <DialogTitle>Select Manufacturer</DialogTitle>
          <DialogDescription>
            Choose a manufacturer or clear to leave unassigned.
          </DialogDescription>
        </DialogHeader>

        <div className="px-6 py-3 shrink-0 space-y-2">
          <div className="flex items-center border rounded-md px-3">
            <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
            <Input
              placeholder="Search manufacturers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="border-0 focus-visible:ring-0 px-0"
              autoFocus
            />
          </div>
          {currentManufacturerId && (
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
          ) : filteredManufacturers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Building2 className="h-12 w-12 text-muted-foreground/70 mb-3" />
              <p className="text-sm text-muted-foreground">
                {searchTerm
                  ? "No manufacturers found"
                  : "No manufacturers available"}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredManufacturers.map((manufacturer) => {
                const isSelected = manufacturer.id === currentManufacturerId;
                return (
                  <button
                    key={manufacturer.id}
                    onClick={() => handleSelect(manufacturer)}
                    className={`w-full text-left p-4 rounded-lg border-2 transition-all hover:shadow-md ${
                      isSelected
                        ? "border-blue-500 bg-blue-500/10"
                        : "border-border hover:border-border"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {manufacturer.logo ? (
                        <Image
                          src={manufacturer.logo}
                          alt={manufacturer.name}
                          width={40}
                          height={40}
                          className="w-10 h-10 rounded object-contain bg-surface border"
                          unoptimized
                        />
                      ) : (
                        <div className="w-10 h-10 rounded bg-muted flex items-center justify-center">
                          <Building2 className="w-5 h-5 text-muted-foreground/70" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-foreground">
                          {manufacturer.name}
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
