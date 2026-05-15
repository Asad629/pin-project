"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { TenantLevel } from "@pin/contracts/entities";
import type { TenantLevelRequest } from "@pin/contracts/tenants";
import {
  AlertTriangle,
  Check,
  GripVertical,
  MoreHorizontal,
  Pencil,
  RefreshCw,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useSyncLevels } from "../hooks/use-levels";

interface LevelsSectionProps {
  tenantId: string | undefined;
  levels: TenantLevel[];
  onChange?: (levels: TenantLevelRequest[] | null) => void;
}

interface SortableLevelRowProps {
  level: TenantLevelRequest;
  isEditing: boolean;
  editingLevelName: string;
  editingLevelShortName: string;
  setEditingLevelName: (name: string) => void;
  setEditingLevelShortName: (name: string) => void;
  onStartEdit: () => void;
  onSave: () => void;
  onCancel: () => void;
  onSetDefault: () => void;
  onDelete: () => void;
}

function SortableLevelRow({
  level,
  isEditing,
  editingLevelName,
  editingLevelShortName,
  setEditingLevelName,
  setEditingLevelShortName,
  onStartEdit,
  onSave,
  onCancel,
  onSetDefault,
  onDelete,
}: SortableLevelRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: level.mappedinId });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <TableRow ref={setNodeRef} style={style}>
      <TableCell className="w-[40px]">
        <button
          type="button"
          className="cursor-grab active:cursor-grabbing p-1 hover:bg-muted rounded"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </button>
      </TableCell>
      <TableCell>
        {isEditing ? (
          <Input
            value={editingLevelName}
            onChange={(e) => setEditingLevelName(e.target.value)}
            className="h-7 text-sm"
          />
        ) : (
          <div className="flex items-center gap-2">
            {level.name}
            {level.isDefault && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Badge variant="default" className="h-5 px-1.5 text-xs">
                    Default
                  </Badge>
                </TooltipTrigger>
                <TooltipContent>
                  <p>
                    The default level determines the initial view when users
                    first access the map.
                  </p>
                </TooltipContent>
              </Tooltip>
            )}
          </div>
        )}
      </TableCell>
      <TableCell>
        {isEditing ? (
          <Input
            value={editingLevelShortName}
            onChange={(e) => setEditingLevelShortName(e.target.value)}
            className="h-7 text-sm w-20"
            placeholder="e.g. L1"
          />
        ) : (
          <span className="text-muted-foreground">
            {level.shortName || "-"}
          </span>
        )}
      </TableCell>
      <TableCell>
        <code className="text-xs bg-muted px-1.5 py-0.5 rounded">
          {level.mappedinId}
        </code>
      </TableCell>
      <TableCell>
        {isEditing ? (
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={onSave}
            >
              <Check className="h-4 w-4 text-green-600" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={onCancel}
            >
              <X className="h-4 w-4 text-muted-foreground" />
            </Button>
          </div>
        ) : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onStartEdit}>
                <Pencil className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
              {!level.isDefault && (
                <DropdownMenuItem onClick={onSetDefault}>
                  <Star className="h-4 w-4 mr-2" />
                  Set as default
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={onDelete} className="text-red-600">
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </TableCell>
    </TableRow>
  );
}

function mapLevelsToRequest(levels: TenantLevel[]): TenantLevelRequest[] {
  return levels.map((l) => ({
    mappedinId: l.mappedinId,
    name: l.name,
    shortName: l.shortName ?? null,
    sortOrder: l.sortOrder,
    isDefault: l.isDefault,
  }));
}

export function LevelsSection({
  tenantId,
  levels,
  onChange,
}: LevelsSectionProps) {
  const [showSyncConfirm, setShowSyncConfirm] = useState(false);
  const [showSetDefaultConfirm, setShowSetDefaultConfirm] = useState(false);
  const [levelToSetDefault, setLevelToSetDefault] =
    useState<TenantLevelRequest | null>(null);
  const [editingLevel, setEditingLevel] = useState<string | null>(null);
  const [editingLevelName, setEditingLevelName] = useState("");
  const [editingLevelShortName, setEditingLevelShortName] = useState("");
  const [localLevels, setLocalLevels] = useState<TenantLevelRequest[]>(() =>
    mapLevelsToRequest(levels),
  );
  const [hasChanges, setHasChanges] = useState(false);
  const [prevLevels, setPrevLevels] = useState<TenantLevel[]>(levels);

  const syncLevels = useSyncLevels();

  if (levels !== prevLevels) {
    setPrevLevels(levels);
    setLocalLevels(mapLevelsToRequest(levels));
    setHasChanges(false);
  }

  useEffect(() => {
    onChange?.(hasChanges ? localLevels : null);
  }, [hasChanges, localLevels, onChange]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleSyncLevels = async () => {
    if (!tenantId) return;
    const result = await syncLevels.mutateAsync(tenantId);
    setShowSyncConfirm(false);

    if (result.levels) {
      setLocalLevels(result.levels);
      setHasChanges(true);
    }
  };

  const handleStartEditLevel = (level: TenantLevelRequest) => {
    setEditingLevel(level.mappedinId);
    setEditingLevelName(level.name);
    setEditingLevelShortName(level.shortName || "");
  };

  const handleSaveLevel = (level: TenantLevelRequest) => {
    setLocalLevels((prev) =>
      prev.map((l) =>
        l.mappedinId === level.mappedinId
          ? {
              ...l,
              name: editingLevelName,
              shortName: editingLevelShortName || null,
            }
          : l,
      ),
    );
    setHasChanges(true);
    setEditingLevel(null);
  };

  const handleSetDefaultClick = (level: TenantLevelRequest) => {
    setLevelToSetDefault(level);
    setShowSetDefaultConfirm(true);
  };

  const handleSetDefault = () => {
    if (!levelToSetDefault) return;
    setLocalLevels((prev) =>
      prev.map((l) => ({
        ...l,
        isDefault: l.mappedinId === levelToSetDefault.mappedinId,
      })),
    );
    setHasChanges(true);
    setShowSetDefaultConfirm(false);
    setLevelToSetDefault(null);
  };

  const handleDeleteLevel = (level: TenantLevelRequest) => {
    setLocalLevels((prev) =>
      prev.filter((l) => l.mappedinId !== level.mappedinId),
    );
    setHasChanges(true);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = localLevels.findIndex((l) => l.mappedinId === active.id);
    const newIndex = localLevels.findIndex((l) => l.mappedinId === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(localLevels, oldIndex, newIndex).map(
      (level, index) => ({ ...level, sortOrder: index }),
    );
    setLocalLevels(reordered);
    setHasChanges(true);
  };

  return (
    <>
      <div className="border-t pt-4 mt-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="flex items-center gap-2 text-sm font-medium">
            Levels
            <Badge variant="secondary">{localLevels.length}</Badge>
          </h3>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowSyncConfirm(true)}
            disabled={syncLevels.isPending}
          >
            {syncLevels.isPending ? (
              <Spinner className="mr-2" />
            ) : (
              <RefreshCw className="mr-2 h-4 w-4" />
            )}
            Sync from Mappedin
          </Button>
        </div>

        {localLevels.length === 0 ? (
          <div className="text-sm text-muted-foreground py-4 text-center border rounded-md">
            No levels configured. Click &quot;Sync from Mappedin&quot; to fetch
            levels.
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[40px]"></TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Short Name</TableHead>
                    <TableHead>Mappedin ID</TableHead>
                    <TableHead className="w-[60px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <SortableContext
                    items={localLevels.map((l) => l.mappedinId)}
                    strategy={verticalListSortingStrategy}
                  >
                    {localLevels.map((level) => (
                      <SortableLevelRow
                        key={level.mappedinId}
                        level={level}
                        isEditing={editingLevel === level.mappedinId}
                        editingLevelName={editingLevelName}
                        editingLevelShortName={editingLevelShortName}
                        setEditingLevelName={setEditingLevelName}
                        setEditingLevelShortName={setEditingLevelShortName}
                        onStartEdit={() => handleStartEditLevel(level)}
                        onSave={() => handleSaveLevel(level)}
                        onCancel={() => setEditingLevel(null)}
                        onSetDefault={() => handleSetDefaultClick(level)}
                        onDelete={() => handleDeleteLevel(level)}
                      />
                    ))}
                  </SortableContext>
                </TableBody>
              </Table>
            </div>
          </DndContext>
        )}
      </div>

      <Dialog open={showSyncConfirm} onOpenChange={setShowSyncConfirm}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
              Sync Levels from Mappedin
            </DialogTitle>
            <DialogDescription>
              This will fetch the latest floor data from Mappedin and update the
              levels shown below. Click Save to apply the changes.
            </DialogDescription>
          </DialogHeader>
          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 text-sm text-yellow-800">
            <strong>Note:</strong> Your current level names will be replaced
            with Mappedin data. The default level setting will be preserved.
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowSyncConfirm(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleSyncLevels}
              disabled={syncLevels.isPending}
            >
              {syncLevels.isPending && <Spinner className="mr-2" />}
              Sync Levels
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={showSetDefaultConfirm}
        onOpenChange={setShowSetDefaultConfirm}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
              Set Default Level
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to set this level as the default?
            </DialogDescription>
          </DialogHeader>
          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 text-sm text-yellow-800">
            <strong>Note:</strong> This will set{" "}
            <strong>{levelToSetDefault?.name}</strong> as the default level. The
            map will load to this level when first opened.
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShowSetDefaultConfirm(false);
                setLevelToSetDefault(null);
              }}
            >
              Cancel
            </Button>
            <Button type="button" onClick={handleSetDefault}>
              Set as Default
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
