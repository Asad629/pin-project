import type { Department, Media } from "@pin/contracts/entities";
import type {
  ImageAnalysisContext,
  ImageAnalysisResult,
} from "@pin/contracts/pins";
import * as ImagePicker from "expo-image-picker";
import useDepartmentsData from "hooks/departments/useDepartmentsData";
import { useCallback, useRef, useState } from "react";
import { saveMediaRecords, uploadMedia } from "services/mediaUpload";
import { analyzeImage } from "services/pins";
import { toast } from "sonner-native";
import { useNewPinActions } from "src/stores";

interface UseImageAnalysisReturn {
  isAnalyzing: boolean;
  aiSuggested: boolean;
  analysisError: string | null;
  captureAndAnalyze: () => void;
  clearSuggestions: () => void;
  clearAnalysisError: () => void;
}

interface ImageAnalysisFlowOptions {
  analysisContext?: ImageAnalysisContext;
  addMedia: (media: Media[]) => void;
  removeMedia: (media: Media) => void;
  applyAnalysis: (
    analysis: ImageAnalysisResult,
    departments?: Department[],
  ) => void;
  clearAppliedSuggestions: () => void;
}

export const useImageAnalysisFlow = ({
  analysisContext = "pin",
  addMedia,
  removeMedia,
  applyAnalysis,
  clearAppliedSuggestions,
}: ImageAnalysisFlowOptions): UseImageAnalysisReturn => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiSuggested, setAiSuggested] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const isBusyRef = useRef(false);
  const { data: departments } = useDepartmentsData();

  const captureAndAnalyze = useCallback(async () => {
    if (isBusyRef.current) return;
    isBusyRef.current = true;

    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        toast.warning("Camera permission is required");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        quality: 1,
      });

      if (result.canceled) return;

      const asset = result.assets[0];
      setIsAnalyzing(true);

      const uploaded = await uploadMedia([
        {
          uri: asset.uri,
          name: asset.fileName ?? undefined,
          size: asset.fileSize ?? undefined,
          mimeType: asset.mimeType ?? undefined,
        },
      ]);

      const saved = await saveMediaRecords(uploaded);
      if (saved.length > 0) {
        addMedia(saved);
      }

      const mediaId = saved[0]?.id;
      if (!mediaId) {
        if (saved.length > 0) saved.forEach((m) => removeMedia(m));
        throw new Error("Upload failed — no media record returned");
      }

      let analysis: ImageAnalysisResult;
      try {
        analysis = await analyzeImage(mediaId, analysisContext);
      } catch (err) {
        if (saved.length > 0) saved.forEach((m) => removeMedia(m));
        throw err;
      }

      applyAnalysis(analysis, departments);
      setAiSuggested(true);
    } catch (error: any) {
      if (error?.canceled) return;
      const message =
        error?.response?.data?.errors?.[0]?.detail ||
        error?.response?.data?.message ||
        error?.message ||
        "Failed to analyze image";
      setAnalysisError(message);
    } finally {
      setIsAnalyzing(false);
      isBusyRef.current = false;
    }
  }, [departments, addMedia, removeMedia, applyAnalysis, analysisContext]);

  const clearSuggestions = useCallback(() => {
    clearAppliedSuggestions();
    setAiSuggested(false);
    isBusyRef.current = false;
  }, [clearAppliedSuggestions]);

  const clearAnalysisError = useCallback(() => {
    setAnalysisError(null);
  }, []);

  return {
    isAnalyzing,
    aiSuggested,
    analysisError,
    captureAndAnalyze,
    clearSuggestions,
    clearAnalysisError,
  };
};

const useImageAnalysis = (): UseImageAnalysisReturn => {
  const {
    setTitle,
    setDescription,
    setAssignee,
    setChecklistItems,
    setTags,
    setAiAssisted,
    addMedia,
    removeMedia,
  } = useNewPinActions();

  const applyAnalysis = useCallback(
    (analysis: ImageAnalysisResult, departments?: Department[]) => {
      setTitle(analysis.title);
      setDescription(analysis.description);

      if (analysis.departmentId && departments) {
        const dept = departments.find((d) => d.id === analysis.departmentId);
        if (dept) {
          setAssignee({
            department: dept,
            assignedToDepartment: dept,
          });
        }
      }

      if (analysis.checklistItems.length > 0) {
        setChecklistItems(
          analysis.checklistItems.map((text, i) => ({
            id: `ai-${i}`,
            text,
          })),
        );
      }

      if (analysis.tags.length > 0) {
        setTags(analysis.tags);
      }

      setAiAssisted(true, analysis.aiModel);
    },
    [
      setTitle,
      setDescription,
      setAssignee,
      setChecklistItems,
      setTags,
      setAiAssisted,
    ],
  );

  const clearAppliedSuggestions = useCallback(() => {
    setTitle("");
    setDescription("");
    setAssignee(null);
    setChecklistItems([]);
    setTags([]);
    setAiAssisted(false, null);
  }, [
    setTitle,
    setDescription,
    setAssignee,
    setChecklistItems,
    setTags,
    setAiAssisted,
  ]);

  return useImageAnalysisFlow({
    addMedia,
    removeMedia,
    applyAnalysis,
    clearAppliedSuggestions,
  });
};

export default useImageAnalysis;
