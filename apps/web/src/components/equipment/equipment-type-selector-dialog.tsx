"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import Colors from "@/lib/colors";
import type { EquipmentType } from "@pin/contracts/entities";
import { Search, Wrench } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { useEquipmentTypes } from "./hooks/use-equipment";

interface EquipmentTypeSelectorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (type: EquipmentType) => void;
  currentTypeId?: string;
}

export function EquipmentTypeSelectorDialog({
  open,
  onOpenChange,
  onSelect,
  currentTypeId,
}: EquipmentTypeSelectorDialogProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const { data: types = [], isLoading } = useEquipmentTypes();

  useEffect(() => {
    if (!open) {
      setTimeout(() => setSearchTerm(""), 0);
    }
  }, [open]);

  const filteredTypes = useMemo(() => {
    if (!searchTerm) return types;
    const query = searchTerm.toLowerCase();
    return types.filter(
      (type) =>
        type.name.toLowerCase().includes(query) ||
        type.description?.toLowerCase().includes(query),
    );
  }, [types, searchTerm]);

  const handleSelect = (type: EquipmentType) => {
    onSelect(type);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 max-h-[85vh] flex flex-col">
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle>Select Equipment Type</DialogTitle>
          <DialogDescription>
            Choose the type of equipment you are creating.
          </DialogDescription>
        </DialogHeader>

        <div className="px-6 py-3 shrink-0">
          <div className="flex items-center border rounded-md px-3">
            <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
            <Input
              placeholder="Search equipment types..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="border-0 focus-visible:ring-0 px-0"
              autoFocus
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 pb-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Spinner className="h-6 w-6" />
            </div>
          ) : filteredTypes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Wrench className="h-12 w-12 text-muted-foreground/70 mb-3" />
              <p className="text-sm text-muted-foreground">
                {searchTerm
                  ? "No equipment types found"
                  : "No equipment types available"}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredTypes.map((type) => {
                const isSelected = type.id === currentTypeId;
                return (
                  <button
                    key={type.id}
                    onClick={() => handleSelect(type)}
                    className={`w-full text-left p-4 rounded-lg border-2 transition-all hover:shadow-md ${
                      isSelected
                        ? "border-blue-500 bg-blue-500/10"
                        : "border-border hover:border-border"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className="shrink-0 w-10 h-10 rounded-lg flex items-center justify-center"
                        style={{
                          backgroundColor: type.color || Colors.orange.medium,
                        }}
                      >
                        {type.icon ? (
                          <Image
                            src={type.icon}
                            alt={type.name}
                            width={20}
                            height={20}
                            className="w-5 h-5 object-contain"
                            unoptimized
                          />
                        ) : (
                          <Wrench className="w-5 h-5 text-white" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-foreground">
                          {type.name}
                        </p>
                        {type.description && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {type.description}
                          </p>
                        )}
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
