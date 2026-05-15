import * as ImagePicker from "expo-image-picker";
import { useCallback, useState } from "react";
import { Platform } from "react-native";
import { uploadMedia } from "services/mediaUpload";
import { ErrorAlert } from "shared/components/alerts/ErrorAlert";
import useUserServices from "./useUserServices";

interface UseProfilePictureReturn {
  isUploading: boolean;
  pickFromLibrary: () => Promise<void>;
  takePhoto: () => Promise<void>;
  removePhoto: () => Promise<void>;
}

const useProfilePicture = (): UseProfilePictureReturn => {
  const [isUploading, setIsUploading] = useState(false);
  const { user, updateUserAsync } = useUserServices();

  const requestPermission = async (
    permissionFn: () => Promise<
      | ImagePicker.MediaLibraryPermissionResponse
      | ImagePicker.CameraPermissionResponse
    >,
  ): Promise<boolean> => {
    const { status } = await permissionFn();
    if (status !== "granted") {
      ErrorAlert.show("Permission is required to access your photos.");
      return false;
    }
    return true;
  };

  const uploadAndUpdate = useCallback(
    async (asset: ImagePicker.ImagePickerAsset) => {
      setIsUploading(true);
      try {
        const uploaded = await uploadMedia([
          {
            uri: asset.uri,
            name: asset.fileName,
            size: asset.fileSize,
            mimeType: asset.mimeType,
          },
        ]);

        if (uploaded.length > 0) {
          await updateUserAsync({ profilePicture: uploaded[0].key });
        }
      } catch (error) {
        ErrorAlert.show("Failed to upload profile picture. Please try again.");
        console.error("Profile picture upload error:", error);
      } finally {
        setIsUploading(false);
      }
    },
    [updateUserAsync],
  );

  const pickFromLibrary = useCallback(async () => {
    const hasPermission = await requestPermission(
      ImagePicker.requestMediaLibraryPermissionsAsync,
    );
    if (!hasPermission) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: Platform.OS === "ios",
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled && result.assets[0]) {
      await uploadAndUpdate(result.assets[0]);
    }
  }, [uploadAndUpdate]);

  const takePhoto = useCallback(async () => {
    const hasPermission = await requestPermission(
      ImagePicker.requestCameraPermissionsAsync,
    );
    if (!hasPermission) return;

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      allowsEditing: Platform.OS === "ios",
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled && result.assets[0]) {
      await uploadAndUpdate(result.assets[0]);
    }
  }, [uploadAndUpdate]);

  const removePhoto = useCallback(async () => {
    if (!user?.profilePicture) return;

    setIsUploading(true);
    try {
      await updateUserAsync({ profilePicture: null });
    } catch (error) {
      ErrorAlert.show("Failed to remove profile picture. Please try again.");
      console.error("Profile picture remove error:", error);
    } finally {
      setIsUploading(false);
    }
  }, [user?.profilePicture, updateUserAsync]);

  return {
    isUploading,
    pickFromLibrary,
    takePhoto,
    removePhoto,
  };
};

export default useProfilePicture;
