"use client";

import { useCreateIncident } from "@/components/incidents/hooks/use-create-incident";
import { FollowersSelector } from "@/components/pins/create/followers-selector";
import {
  AssigneeSelectorDialog,
  type AssigneeValue,
} from "@/components/shared/assignee-selector-dialog";
import { AttachmentsSection } from "@/components/shared/attachments";
import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import { LocationPickerDialog } from "@/components/shared/dialogs/location-picker-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { useAlert } from "@/hooks/use-alert";
import { useAuthStore } from "@/lib/stores/auth-store";
import { cn, getFullName } from "@/lib/utils";
import type { Media, User } from "@pin/contracts/entities";
import { getSubcategoriesForType } from "@pin/contracts/entities";
import type { IncidentType } from "@pin/contracts/incidents";
import { Activity, AlertTriangle, Loader2, MapPin, Shield } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

const INCIDENT_TYPE_OPTIONS: {
  value: IncidentType;
  label: string;
  icon: React.ReactNode;
  description: string;
}[] = [
  {
    value: "SECURITY",
    label: "Security",
    icon: <Shield className="w-5 h-5" />,
    description: "Security-related incidents",
  },
  {
    value: "SAFETY",
    label: "Safety",
    icon: <AlertTriangle className="w-5 h-5" />,
    description: "Safety-related incidents",
  },
  {
    value: "MEDICAL",
    label: "Medical",
    icon: <Activity className="w-5 h-5" />,
    description: "Medical emergencies and incidents",
  },
];

export function CreateIncidentForm() {
  const router = useRouter();
  const currentUser = useAuthStore((state) => state.user);
  const { mutate: createIncident, isPending } = useCreateIncident();
  const { showAlert } = useAlert();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [incidentType, setIncidentType] = useState<IncidentType | "">("");
  const [subcategory, setSubcategory] = useState("");
  const [followers, setFollowers] = useState<User[]>([]);
  const [assignee, setAssignee] = useState<User | null>(null);
  const [assigneeDialogOpen, setAssigneeDialogOpen] = useState(false);
  const [media, setMedia] = useState<Media[]>([]);
  const [locationDialogOpen, setLocationDialogOpen] = useState(false);

  const subcategories = useMemo(
    () =>
      incidentType ? getSubcategoriesForType(incidentType as IncidentType) : [],
    [incidentType],
  );

  const handleTypeChange = (value: string) => {
    setIncidentType(value as IncidentType);
    setSubcategory("");
  };

  const handleSubcategoryChange = (value: string) => {
    setSubcategory(value);
  };

  const validate = (): boolean => {
    const errors: string[] = [];

    if (!incidentType) errors.push("Incident type is required");
    if (!subcategory) errors.push("Subcategory is required");
    if (!title.trim()) errors.push("Title is required");

    if (errors.length > 0) {
      showAlert(errors[0], "destructive");
      return false;
    }

    return true;
  };

  const handleLocationSubmit = async (locationData: {
    coordinates: string;
    levelId: string;
    mappedinLocationId: string | null;
  }) => {
    if (!currentUser || !validate() || !incidentType) return;

    const mediaIds = media.map((m) => m.id!).filter(Boolean);
    const selectedIncidentType = incidentType;

    createIncident(
      {
        title: title.trim(),
        description: description.trim() || undefined,
        coordinates: locationData.coordinates,
        levelId: locationData.levelId,
        mappedinLocationId: locationData.mappedinLocationId || undefined,
        reportedById: currentUser.id,
        incidentType: selectedIncidentType,
        incidentSubcategory: subcategory,
        mediaIds: mediaIds.length > 0 ? mediaIds : undefined,
        followerIds:
          followers.length > 0 ? followers.map((f) => f.id) : undefined,
        assigneeId: assignee?.id,
      },
      {
        onSuccess: () => {
          setLocationDialogOpen(false);
        },
      },
    );
  };

  const handleOpenLocationPicker = () => {
    if (!validate()) return;
    setLocationDialogOpen(true);
  };

  const handleCancel = () => {
    router.back();
  };

  const disabledFollowerIds = [currentUser?.id, assignee?.id].filter(
    Boolean,
  ) as string[];

  return (
    <div className="space-y-6">
      <div className="bg-surface rounded-lg border p-6 space-y-6">
        <div className="space-y-2">
          <Label htmlFor="title">
            Title <span className="text-destructive">*</span>
          </Label>
          <Input
            id="title"
            placeholder="Enter incident title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            placeholder="Add a description..."
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label>
            Incident Type <span className="text-destructive">*</span>
          </Label>
          <div className="grid grid-cols-3 gap-3">
            {INCIDENT_TYPE_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => handleTypeChange(option.value)}
                className={cn(
                  "flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all text-center",
                  incidentType === option.value
                    ? "border-foreground bg-muted/50"
                    : "border-border hover:border-border",
                )}
              >
                <div
                  className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center",
                    incidentType === option.value
                      ? "bg-foreground text-background"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  {option.icon}
                </div>
                <span className="text-sm font-medium">{option.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label>
            Subcategory <span className="text-destructive">*</span>
          </Label>
          <Select
            value={subcategory}
            onValueChange={handleSubcategoryChange}
            disabled={!incidentType || subcategories.length === 0}
          >
            <SelectTrigger>
              <SelectValue
                placeholder={
                  incidentType
                    ? subcategories.length > 0
                      ? "Select a subcategory"
                      : "No subcategories available"
                    : "Select incident type first"
                }
              />
            </SelectTrigger>
            <SelectContent>
              {subcategories.map((sub) => (
                <SelectItem key={sub} value={sub}>
                  {sub}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Assignee</Label>
          <Button
            type="button"
            variant="outline"
            className="w-full justify-start gap-2 font-normal"
            onClick={() => setAssigneeDialogOpen(true)}
          >
            {assignee ? (
              <>
                <UserAvatar user={assignee} size={20} />
                {getFullName(assignee)}
              </>
            ) : (
              <span className="text-muted-foreground">Select assignee...</span>
            )}
          </Button>
        </div>

        <AssigneeSelectorDialog
          open={assigneeDialogOpen}
          onOpenChange={setAssigneeDialogOpen}
          value={
            assignee
              ? {
                  user: assignee,
                  assignedToDepartment: assignee
                    .departments?.[0] as AssigneeValue["assignedToDepartment"],
                }
              : null
          }
          onSelect={(val: AssigneeValue) => {
            setAssignee(val.user ?? null);
          }}
          title="Select Assignee"
          usersOnly
        />

        <Separator />

        <AttachmentsSection
          media={media}
          onUploadComplete={(newMedia) => {
            setMedia((prev) => [...prev, ...newMedia]);
          }}
          onRemove={(removedMedia) => {
            setMedia((prev) => prev.filter((m) => m.id !== removedMedia.id));
          }}
          showDragDrop
          skipConfirmation
          label="Media"
        />

        <Separator />

        <FollowersSelector
          value={followers}
          onChange={setFollowers}
          disabledIds={disabledFollowerIds}
        />
      </div>

      <div className="flex justify-end gap-3 pt-3">
        <Button
          type="button"
          variant="outline"
          onClick={handleCancel}
          disabled={isPending}
        >
          Cancel
        </Button>
        <Button
          type="button"
          onClick={handleOpenLocationPicker}
          disabled={isPending}
        >
          {isPending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <MapPin className="mr-2 h-4 w-4" />
          )}
          Select Location
        </Button>
      </div>

      <LocationPickerDialog
        open={locationDialogOpen}
        onOpenChange={setLocationDialogOpen}
        onSubmit={handleLocationSubmit}
        marker={{ type: "incident" }}
        isSubmitting={isPending}
      />
    </div>
  );
}
