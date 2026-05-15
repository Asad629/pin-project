import type { Department } from "@pin/contracts/entities";
import type { ImageAnalysisResult } from "@pin/contracts/pins";
import { useCallback } from "react";
import { useImageAnalysisFlow } from "src/features/create-pin/hooks/useImageAnalysis";
import { useNewSeriesActions } from "src/stores/newSeriesStore";

const useSeriesImageAnalysis = () => {
  const actions = useNewSeriesActions();

  const applyAnalysis = useCallback(
    (analysis: ImageAnalysisResult, departments?: Department[]) => {
      actions.setTitle(analysis.title);
      actions.setDescription(analysis.description);

      if (analysis.departmentId && departments) {
        const dept = departments.find((d) => d.id === analysis.departmentId);
        if (dept) {
          actions.setAssignee({
            department: dept,
            assignedToDepartment: dept,
          });
        }
      }

      if (analysis.checklistItems.length > 0) {
        actions.setChecklistItems(
          analysis.checklistItems.map((text, i) => ({
            id: `ai-series-${i}`,
            text,
          })),
        );
        actions.setToggleVisibility("checklist", true);
      }

      if (analysis.tags.length > 0) {
        actions.setTags(analysis.tags);
      }

      actions.setAiAssisted(true, analysis.aiModel);
    },
    [actions],
  );

  const clearAppliedSuggestions = useCallback(() => {
    actions.setTitle("");
    actions.setDescription("");
    actions.setAssignee(null);
    actions.setChecklistItems([]);
    actions.setTags([]);
    actions.setAiAssisted(false, null);
  }, [actions]);

  return useImageAnalysisFlow({
    analysisContext: "recurring",
    addMedia: actions.addMedia,
    removeMedia: actions.removeMedia,
    applyAnalysis,
    clearAppliedSuggestions,
  });
};

export default useSeriesImageAnalysis;
