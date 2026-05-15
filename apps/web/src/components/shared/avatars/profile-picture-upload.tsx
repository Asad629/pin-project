"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useUpdateUser } from "@/components/users/hooks/use-users";
import { useAlert } from "@/hooks/use-alert";
import { api } from "@/lib/api";
import { useAuthStore } from "@/lib/stores";
import { getFullName } from "@/lib/utils";
import type { UpdateUserRequest } from "@pin/contracts/users";
import { Camera, Eye, Loader2, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";

const AVATAR_COLOR = "#64748B";

interface PresignedUrlResult {
  uploadUrl: string;
  key: string;
}

interface ProfilePictureUploadProps {
  userId: string;
  user: {
    firstName: string;
    lastName: string;
    profilePicture?: string | null;
  };
  size?: number;
  fontSize?: number;
  canEdit?: boolean;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function ProfilePictureUpload({
  userId,
  user,
  size = 64,
  fontSize,
  canEdit = true,
}: ProfilePictureUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { showAlert } = useAlert();
  const updateUser = useUpdateUser();
  const updateAuthUser = useAuthStore((state) => state.updateUser);
  const currentUserId = useAuthStore((state) => state.user?.id);
  const isSelf = currentUserId === userId;

  const fullName = getFullName(user);

  async function handleFileSelect(files: FileList | null) {
    if (!files || files.length === 0) return;

    const file = files[0];
    if (!file.type.startsWith("image/")) {
      showAlert("Please select an image file", "destructive");
      return;
    }

    setIsUploading(true);
    setIsOpen(false);

    try {
      const presignedResponse = await api.post<{
        data: PresignedUrlResult[];
      }>("/media/presigned-urls", {
        files: [{ filename: file.name, contentType: file.type }],
      });

      const presignedResults = presignedResponse.data;
      if (!Array.isArray(presignedResults) || presignedResults.length === 0) {
        throw new Error("Invalid response from server");
      }

      const result = presignedResults[0];
      const uploadResponse = await fetch(result.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });

      if (!uploadResponse.ok) {
        throw new Error(`Failed to upload image: ${uploadResponse.status}`);
      }

      const data: UpdateUserRequest = { profilePicture: result.key };
      await updateUser.mutateAsync({
        id: userId,
        data,
      });

      if (isSelf) {
        updateAuthUser({ profilePicture: result.key });
      }
    } catch (error) {
      showAlert(
        error instanceof Error ? error.message : "Failed to upload photo",
        "destructive",
      );
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  async function handleRemove() {
    setIsOpen(false);
    setIsUploading(true);

    try {
      const data: UpdateUserRequest = { profilePicture: null };
      await updateUser.mutateAsync({
        id: userId,
        data,
      });

      if (isSelf) {
        updateAuthUser({ profilePicture: undefined });
      }
    } catch (error) {
      showAlert(
        error instanceof Error ? error.message : "Failed to remove photo",
        "destructive",
      );
    } finally {
      setIsUploading(false);
    }
  }

  if (!canEdit) {
    const hasPhoto = !!user.profilePicture;
    return (
      <>
        <button
          type="button"
          onClick={() => hasPhoto && setIsOpen(true)}
          className={hasPhoto ? "cursor-pointer" : "cursor-default"}
          disabled={!hasPhoto}
        >
          <Avatar className="shrink-0" style={{ width: size, height: size }}>
            {user.profilePicture ? (
              <AvatarImage src={user.profilePicture} alt={fullName} />
            ) : null}
            <AvatarFallback
              className="text-white font-semibold"
              style={{
                backgroundColor: AVATAR_COLOR,
                fontSize: fontSize ?? Math.round(size * 0.45),
              }}
            >
              {getInitials(fullName)}
            </AvatarFallback>
          </Avatar>
        </button>
        {hasPhoto && (
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent className="max-w-lg p-0 overflow-hidden bg-black border-none">
              <DialogTitle className="sr-only">{fullName}</DialogTitle>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={user.profilePicture!}
                alt={fullName}
                className="w-full h-auto"
              />
            </DialogContent>
          </Dialog>
        )}
      </>
    );
  }

  return (
    <>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className="relative group rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            disabled={isUploading}
          >
            <Avatar className="shrink-0" style={{ width: size, height: size }}>
              {user.profilePicture ? (
                <AvatarImage src={user.profilePicture} alt={fullName} />
              ) : null}
              <AvatarFallback
                className="text-white font-semibold"
                style={{
                  backgroundColor: AVATAR_COLOR,
                  fontSize: fontSize ?? Math.round(size * 0.45),
                }}
              >
                {getInitials(fullName)}
              </AvatarFallback>
            </Avatar>
            {isUploading ? (
              <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50">
                <Loader2
                  className="animate-spin text-white"
                  style={{ width: size * 0.35, height: size * 0.35 }}
                />
              </div>
            ) : (
              <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/0 group-hover:bg-black/40 transition-colors">
                <Camera
                  className="text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ width: size * 0.3, height: size * 0.3 }}
                />
              </div>
            )}
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-48 p-2" align="start">
          <div className="flex flex-col gap-1">
            {user.profilePicture && (
              <Button
                variant="ghost"
                size="sm"
                className="justify-start"
                onClick={() => {
                  setIsOpen(false);
                  setIsViewerOpen(true);
                }}
              >
                <Eye className="h-4 w-4 mr-2" />
                View Photo
              </Button>
            )}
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
                onClick={handleRemove}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Remove Photo
              </Button>
            )}
          </div>
        </PopoverContent>
      </Popover>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => handleFileSelect(e.target.files)}
        className="hidden"
      />
      {user.profilePicture && (
        <Dialog open={isViewerOpen} onOpenChange={setIsViewerOpen}>
          <DialogContent className="max-w-lg p-0 overflow-hidden bg-black border-none">
            <DialogTitle className="sr-only">{fullName}</DialogTitle>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={user.profilePicture}
              alt={fullName}
              className="w-full h-auto"
            />
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
