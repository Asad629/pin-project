"use client";

import { useUpdateUser } from "@/components/users/hooks/use-users";
import { useAlert } from "@/hooks/use-alert";
import { api } from "@/lib/api";
import { useAuthStore } from "@/lib/stores";
import type { User } from "@pin/contracts/entities";
import type { UpdateUserRequest } from "@pin/contracts/users";
import { useRef, useState } from "react";

interface PresignedUrlResult {
  uploadUrl: string;
  key: string;
}

export function useProfilePhoto(user: User | null) {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { showAlert } = useAlert();
  const updateUser = useUpdateUser();
  const updateAuthUser = useAuthStore((state) => state.updateUser);

  async function upload(files: FileList | null) {
    if (!files || files.length === 0 || !user) return;

    const file = files[0];
    if (!file.type.startsWith("image/")) {
      showAlert("Please select an image file", "destructive");
      return;
    }

    setIsUploading(true);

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
        id: user.id,
        data,
      });

      updateAuthUser({ profilePicture: result.key });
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

  async function remove() {
    if (!user) return;

    setIsUploading(true);

    try {
      const data: UpdateUserRequest = { profilePicture: null };
      await updateUser.mutateAsync({
        id: user.id,
        data,
      });

      updateAuthUser({ profilePicture: undefined });
    } catch (error) {
      showAlert(
        error instanceof Error ? error.message : "Failed to remove photo",
        "destructive",
      );
    } finally {
      setIsUploading(false);
    }
  }

  return { isUploading, fileInputRef, upload, remove };
}
