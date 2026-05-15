"use client";

import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useProfilePhoto } from "@/hooks/use-profile-photo";
import type { FacilityOption } from "@pin/contracts/auth";
import type { User } from "@pin/contracts/entities";
import {
  Building2,
  Camera,
  Check,
  Loader2,
  LogOut,
  MoreVertical,
  Trash2,
  Upload,
  UserCircle,
  User as UserIcon,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

interface NavUserProps {
  user: User | null;
  userName: string;
  tenantName: string;
  onLogout: () => void;
  facilities?: FacilityOption[];
  isLoadingFacilities?: boolean;
  isSwitchingFacility?: boolean;
  onSwitchFacility?: (facility: FacilityOption) => void;
}

export function NavUser({
  user,
  userName,
  tenantName,
  onLogout,
  facilities = [],
  isLoadingFacilities = false,
  isSwitchingFacility = false,
  onSwitchFacility,
}: NavUserProps) {
  const { isMobile } = useSidebar();
  const [isPhotoPopoverOpen, setIsPhotoPopoverOpen] = useState(false);
  const { isUploading, fileInputRef, upload, remove } = useProfilePhoto(user);
  const showFacilities = facilities.length > 1;

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              {user ? (
                <UserAvatar user={user} size={32} />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <UserIcon className="h-4 w-4" />
                </div>
              )}
              <div className="flex min-w-0 flex-1 flex-col justify-center text-left text-sm leading-tight">
                <span className="truncate font-semibold">
                  {userName || "Admin"}
                </span>
                <span className="truncate text-xs text-sidebar-foreground/70">
                  {user?.email || tenantName}
                </span>
              </div>
              <MoreVertical className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex min-h-12 items-center gap-3 px-2 py-2">
                {user ? (
                  <Popover
                    open={isPhotoPopoverOpen}
                    onOpenChange={setIsPhotoPopoverOpen}
                  >
                    <PopoverTrigger asChild>
                      <button
                        type="button"
                        className="relative flex size-8 shrink-0 items-center justify-center self-center rounded-full group focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        disabled={isUploading}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <UserAvatar user={user} size={32} />
                        {isUploading ? (
                          <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50">
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-white" />
                          </div>
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/0 group-hover:bg-black/40 transition-colors">
                            <Camera className="h-3.5 w-3.5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                        )}
                      </button>
                    </PopoverTrigger>
                    <PopoverContent
                      className="w-48 p-2"
                      align="start"
                      side="right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex flex-col gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="justify-start"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          Upload Photo
                        </Button>
                        {user.profilePicture && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="justify-start text-red-600 hover:text-red-600 hover:bg-red-500/10"
                            onClick={() => {
                              setIsPhotoPopoverOpen(false);
                              remove();
                            }}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Remove Photo
                          </Button>
                        )}
                      </div>
                    </PopoverContent>
                  </Popover>
                ) : (
                  <div className="flex size-8 shrink-0 items-center justify-center self-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                    <UserIcon className="h-4 w-4" />
                  </div>
                )}
                <div className="flex min-w-0 flex-1 flex-col justify-center text-left text-sm leading-tight">
                  <span className="truncate font-semibold">
                    {userName || "Admin"}
                  </span>
                  <span className="truncate text-xs text-sidebar-foreground/70">
                    {user?.email || tenantName}
                  </span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {user?.id && (
              <DropdownMenuItem asChild>
                <Link href={`/users/${user.id}`}>
                  <UserCircle className="mr-2 h-4 w-4" />
                  <span>View Profile</span>
                </Link>
              </DropdownMenuItem>
            )}
            {showFacilities && (
              <>
                <DropdownMenuSeparator />
                {facilities.map((facility) => (
                  <DropdownMenuItem
                    key={facility.id}
                    disabled={
                      facility.isCurrent ||
                      isSwitchingFacility ||
                      isLoadingFacilities
                    }
                    onClick={() => onSwitchFacility?.(facility)}
                    className="gap-2"
                  >
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                    <span className="min-w-0 flex-1 truncate">
                      {facility.name}
                    </span>
                    {facility.isCurrent && (
                      <Check className="h-4 w-4 text-green-600" />
                    )}
                  </DropdownMenuItem>
                ))}
              </>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={onLogout}
              className="text-red-600 dark:text-red-400 focus:text-red-600 dark:focus:text-red-400 focus:bg-red-500/10"
            >
              <LogOut className="mr-2 h-4 w-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => {
            upload(e.target.files);
            setIsPhotoPopoverOpen(false);
          }}
          className="hidden"
        />
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
