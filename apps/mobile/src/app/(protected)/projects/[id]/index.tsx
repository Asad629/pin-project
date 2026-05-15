import { Feather } from "@expo/vector-icons";
import type { Media } from "@pin/contracts/entities";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HeaderLeft, MenuButton } from "shared/components";
import ProgressBar from "shared/components/ProgressBar";
import { PageSheetModal } from "shared/components/ui";
import { formatDueDateOnly, isDateBeforeToday } from "shared/utils";
import { toast } from "sonner-native";
import { Documents, Pins, ProjectDetailsMenu } from "src/features/project";
import { calculateProjectProgress } from "src/features/project/utils/calculateProjectProgress";
import { useMediaManager } from "src/hooks";
import { useProjectDetails, useProjectMedia } from "src/hooks/projects";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import SegmentedTabBar from "src/shared/components/ui/SegmentedTabBar";
import * as DropdownMenu from "zeego/dropdown-menu";

type TabValue = "pins" | "documents";

export default function ProjectDetailsScreen() {
  const Colors = useThemeColors();
  const { id: projectId } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<TabValue>("pins");
  const {
    project,
    isLoading,
    deleteProject,
    updateProject,
    isUpdatingProject,
  } = useProjectDetails(projectId);
  const totalProgress = useMemo(() => {
    if (isLoading || !project) return 0;
    return calculateProjectProgress(
      project.totalCompletePins ?? 0,
      project.totalPins ?? 0,
    );
  }, [project, isLoading]);
  const prevProgress = useRef<number | null>(null);
  const prevStatus = useRef<string | null>(null);
  const [showCloseProjectModal, setShowCloseProjectModal] =
    useState<boolean>(false);
  const router = useRouter();
  const { media, updateProjectMedia } = useProjectMedia(projectId);
  const dueDate = formatDueDateOnly(project?.targetDate);
  const isCompleted = project?.status === "COMPLETED";
  const isOverdue = !isCompleted && isDateBeforeToday(project?.targetDate);
  const totalPins = project?.totalPins ?? 0;
  const totalCompletePins = project?.totalCompletePins ?? 0;

  const mediaManager = useMediaManager({
    existingMedia: media,
    allowMultiple: true,
    onUploadComplete: async (newMedia: Media[]) => {
      try {
        await updateProjectMedia({
          operation: "add",
          mediaIds: newMedia.map((m) => m.id),
        });
      } catch {
        toast.error("Error uploading document");
      }
    },
    onRemove: () => {},
  });

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Project Details" });
  }, []);

  useEffect(() => {
    if (!project) return;
    const isCompletedProgress = totalProgress === 100;
    const wasNotCompletedBefore = prevProgress.current !== 100;
    const isFirstRender = prevProgress.current === null;
    const isReopenedFromCompleted =
      prevStatus.current === "COMPLETED" && project.status === "ACTIVE";

    const shouldShowOnMount =
      isFirstRender &&
      isCompletedProgress &&
      project.status !== "COMPLETED" &&
      !isReopenedFromCompleted;

    const shouldShowOnTransition =
      isCompletedProgress &&
      wasNotCompletedBefore &&
      project.status !== "COMPLETED" &&
      !isReopenedFromCompleted;

    if (shouldShowOnMount || shouldShowOnTransition) {
      setShowCloseProjectModal(true);
    }

    prevProgress.current = totalProgress;
    prevStatus.current = project.status;
  }, [totalProgress, project]);

  const tabOptions = useMemo(
    () => [
      { label: "Pins", value: "pins" },
      { label: "Documents", value: "documents" },
    ],
    [],
  );

  const handleDeleteProject = async () => {
    try {
      await deleteProject();
      mixpanel.track("Project Deleted", {
        projectId,
        projectTitle: project?.title,
      });
      router.dismissTo("/projects");
      toast.success("Project deleted successfully");
    } catch (error) {
      console.error("Error deleting project:", error);
      toast.error("Failed to delete project");
    }
  };

  const handleMenuOptionSelect = async (action: string) => {
    if (action === "edit") {
      router.push({
        pathname: "/(protected)/projects/[id]/edit",
        params: { id: projectId },
      });
      return;
    }
    if (action === "view-edit-followers") {
      router.push({
        pathname: "/(protected)/projects/[id]/followers",
        params: { id: projectId },
      });
      return;
    }
    if (action === "add-category") {
      router.push({
        pathname: "/(protected)/projects/[id]/manage/upsert-category",
        params: { id: projectId },
      });
      return;
    }
    if (action === "complete" || action === "reopen") {
      await updateProject({
        status: action === "complete" ? "COMPLETED" : "ACTIVE",
      });
      toast.success("Project status updated");
    }
  };

  const isActive = project?.status === "ACTIVE";

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          headerShadowVisible: false,
          header: () => (
            <View
              style={[
                styles.headerContainer,
                {
                  paddingTop: insets.top,
                  backgroundColor: Colors.ui.background,
                },
              ]}
            >
              <View style={styles.headerLeftContainer}>
                <HeaderLeft />
              </View>
              <View style={styles.headerRightContainer}>
                {isActive && (
                  <DropdownMenu.Root>
                    <DropdownMenu.Trigger>
                      <Pressable
                        style={styles.addIconButton}
                        disabled={mediaManager.isUploading}
                      >
                        <Feather
                          name="plus"
                          size={26}
                          color={Colors.ui.textSecondary}
                        />
                      </Pressable>
                    </DropdownMenu.Trigger>
                    <DropdownMenu.Content>
                      <DropdownMenu.Sub>
                        <DropdownMenu.SubTrigger key="pin">
                          <DropdownMenu.ItemIcon
                            ios={{ name: "mappin.circle", pointSize: 18 }}
                            androidIconName="ic_menu_mylocation"
                          />
                          <DropdownMenu.ItemTitle>Pin</DropdownMenu.ItemTitle>
                        </DropdownMenu.SubTrigger>
                        <DropdownMenu.SubContent>
                          <DropdownMenu.Item
                            key="create-new-pin"
                            onSelect={() => {
                              mixpanel.track("Add Pin from Project Header", {
                                projectId,
                              });
                              router.push({
                                pathname: "/(protected)/pins/new",
                                params: { projectId },
                              });
                            }}
                          >
                            <DropdownMenu.ItemIcon
                              ios={{ name: "plus.circle", pointSize: 18 }}
                              androidIconName="ic_menu_add"
                            />
                            <DropdownMenu.ItemTitle>
                              Create new pin
                            </DropdownMenu.ItemTitle>
                          </DropdownMenu.Item>
                          <DropdownMenu.Item
                            key="add-existing-pin"
                            onSelect={() => {
                              mixpanel.track(
                                "Add Existing Pin from Project Header",
                                {
                                  projectId,
                                },
                              );
                              router.push({
                                pathname:
                                  "/(protected)/projects/[id]/manage/add-pins-to-category",
                                params: { id: projectId },
                              });
                            }}
                          >
                            <DropdownMenu.ItemIcon
                              ios={{
                                name: "square.and.arrow.down",
                                pointSize: 18,
                              }}
                              androidIconName="ic_menu_add"
                            />
                            <DropdownMenu.ItemTitle>
                              Add existing pin
                            </DropdownMenu.ItemTitle>
                          </DropdownMenu.Item>
                        </DropdownMenu.SubContent>
                      </DropdownMenu.Sub>

                      <DropdownMenu.Sub>
                        <DropdownMenu.SubTrigger key="document">
                          <DropdownMenu.ItemIcon
                            ios={{ name: "doc", pointSize: 18 }}
                            androidIconName="ic_menu_search"
                          />
                          <DropdownMenu.ItemTitle>
                            Document
                          </DropdownMenu.ItemTitle>
                        </DropdownMenu.SubTrigger>
                        <DropdownMenu.SubContent>
                          <DropdownMenu.Item
                            key="take-photo"
                            onSelect={() => mediaManager.addFromCamera()}
                          >
                            <DropdownMenu.ItemIcon
                              ios={{ name: "camera", pointSize: 18 }}
                              androidIconName="ic_menu_camera"
                            />
                            <DropdownMenu.ItemTitle>
                              Take photo
                            </DropdownMenu.ItemTitle>
                          </DropdownMenu.Item>
                          <DropdownMenu.Item
                            key="record-video"
                            onSelect={() => mediaManager.recordVideo()}
                          >
                            <DropdownMenu.ItemIcon
                              ios={{ name: "video", pointSize: 18 }}
                              androidIconName="ic_menu_slideshow"
                            />
                            <DropdownMenu.ItemTitle>
                              Record video
                            </DropdownMenu.ItemTitle>
                          </DropdownMenu.Item>
                          <DropdownMenu.Item
                            key="pick-photo"
                            onSelect={() => mediaManager.addFromGallery()}
                          >
                            <DropdownMenu.ItemIcon
                              ios={{ name: "photo", pointSize: 18 }}
                              androidIconName="ic_menu_gallery"
                            />
                            <DropdownMenu.ItemTitle>
                              Choose photo or video
                            </DropdownMenu.ItemTitle>
                          </DropdownMenu.Item>
                          <DropdownMenu.Item
                            key="pick-document"
                            onSelect={() => mediaManager.addDocument()}
                          >
                            <DropdownMenu.ItemIcon
                              ios={{ name: "doc", pointSize: 18 }}
                              androidIconName="ic_menu_search"
                            />
                            <DropdownMenu.ItemTitle>
                              Choose file
                            </DropdownMenu.ItemTitle>
                          </DropdownMenu.Item>
                        </DropdownMenu.SubContent>
                      </DropdownMenu.Sub>

                      <DropdownMenu.Item
                        key="add-category"
                        onSelect={() => handleMenuOptionSelect("add-category")}
                      >
                        <DropdownMenu.ItemIcon
                          ios={{ name: "folder.badge.plus", pointSize: 18 }}
                          androidIconName="ic_menu_add"
                        />
                        <DropdownMenu.ItemTitle>
                          Category
                        </DropdownMenu.ItemTitle>
                      </DropdownMenu.Item>
                    </DropdownMenu.Content>
                  </DropdownMenu.Root>
                )}
                <ProjectDetailsMenu
                  trigger={
                    <TouchableOpacity
                      onPress={() =>
                        mixpanel.track("Project Details Menu Opened")
                      }
                      disabled={isLoading || isUpdatingProject || !project}
                      activeOpacity={0.7}
                    >
                      <MenuButton />
                    </TouchableOpacity>
                  }
                  project={project}
                  onOptionSelect={handleMenuOptionSelect}
                  onDeleteProject={handleDeleteProject}
                  disabled={isLoading || !project}
                />
              </View>
            </View>
          ),
        }}
      />

      <View
        style={[styles.container, { backgroundColor: Colors.ui.background }]}
      >
        {isLoading && !project ? (
          <View style={styles.loadingState}>
            <ActivityIndicator size="small" color={Colors.blue.medium} />
          </View>
        ) : null}

        {project && (
          <>
            <View
              style={[
                styles.projectSummary,
                {
                  backgroundColor: Colors.ui.card,
                  borderColor: Colors.ui.border,
                },
              ]}
            >
              <Text
                style={[styles.projectTitle, { color: Colors.ui.text }]}
                numberOfLines={2}
              >
                {project.title}
              </Text>

              {project.description ? (
                <Text
                  style={[
                    styles.projectDescription,
                    { color: Colors.ui.textSecondary },
                  ]}
                  numberOfLines={3}
                >
                  {project.description}
                </Text>
              ) : null}

              <View style={styles.progressSection}>
                <View style={styles.progressHeader}>
                  <Text
                    style={[
                      styles.progressLabel,
                      { color: Colors.ui.textSecondary },
                    ]}
                  >
                    Progress
                  </Text>
                  <Text
                    style={[styles.progressText, { color: Colors.ui.text }]}
                  >
                    {totalProgress}%
                  </Text>
                </View>
                <ProgressBar
                  total={totalPins}
                  totalCompleted={totalCompletePins}
                  style={styles.progressBar}
                />
              </View>

              <View style={styles.bottomBadgesRow}>
                <View
                  style={[
                    styles.statusPill,
                    {
                      backgroundColor: isCompleted
                        ? Colors.green.light
                        : Colors.blue.light,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusPillText,
                      {
                        color: isCompleted
                          ? Colors.green.dark
                          : Colors.blue.dark,
                      },
                    ]}
                  >
                    {isCompleted ? "Completed" : "Active"}
                  </Text>
                </View>
                {dueDate ? (
                  <View
                    style={[
                      styles.dueDatePill,
                      {
                        backgroundColor: isOverdue
                          ? Colors.red.lightest
                          : Colors.ui.separator,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.dueDatePillText,
                        {
                          color: isOverdue
                            ? Colors.red.medium
                            : Colors.ui.textSecondary,
                        },
                      ]}
                    >
                      Due {dueDate}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>

            <SegmentedTabBar
              options={tabOptions}
              value={activeTab}
              onValueChange={(value) => setActiveTab(value as TabValue)}
              showBadges={false}
            />

            <View style={styles.tabContent}>
              <View
                style={
                  activeTab === "pins" ? styles.activeTab : styles.inactiveTab
                }
              >
                <Pins projectId={project.id} canEdit={isActive} />
              </View>
              <View
                style={
                  activeTab === "documents"
                    ? styles.activeTab
                    : styles.inactiveTab
                }
              >
                <Documents projectId={project.id} />
              </View>
            </View>
          </>
        )}
      </View>

      {mediaManager.isUploading && (
        <View style={styles.uploadOverlay}>
          <View
            style={[styles.uploadCard, { backgroundColor: Colors.ui.card }]}
          >
            <ActivityIndicator size="small" color={Colors.blue.medium} />
            <Text style={[styles.uploadText, { color: Colors.ui.text }]}>
              Uploading document...
            </Text>
          </View>
        </View>
      )}

      <PageSheetModal
        visible={showCloseProjectModal}
        onClose={() => setShowCloseProjectModal(false)}
        title="Complete Project"
        showConfirmButton={false}
      >
        <View style={styles.completeProjectSheet}>
          <View
            style={[
              styles.completeProjectIcon,
              { backgroundColor: Colors.green.lightest },
            ]}
          >
            <Feather
              name="check-circle"
              size={24}
              color={Colors.green.medium}
            />
          </View>

          <View style={styles.completeProjectTitleContainer}>
            <Text
              style={[
                styles.completeProjectEyebrow,
                { color: Colors.green.medium },
              ]}
            >
              Ready to close
            </Text>
            <Text
              style={[styles.completeProjectTitle, { color: Colors.ui.text }]}
            >
              All project pins are complete
            </Text>
            <Text
              style={[
                styles.completeProjectSubtitle,
                { color: Colors.ui.textSecondary },
              ]}
            >
              Mark this project as completed now, or keep it open if you still
              need to add notes or documents.
            </Text>
          </View>

          <View style={styles.completeProjectActions}>
            <TouchableOpacity
              style={[
                styles.secondaryAction,
                {
                  backgroundColor: Colors.ui.background,
                  borderColor: Colors.ui.border,
                },
              ]}
              onPress={() => setShowCloseProjectModal(false)}
            >
              <Text
                style={[styles.secondaryActionText, { color: Colors.ui.text }]}
              >
                Not yet
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.primaryAction,
                { backgroundColor: Colors.green.medium },
              ]}
              onPress={async () => {
                await handleMenuOptionSelect("complete");
                setShowCloseProjectModal(false);
              }}
            >
              <Text style={styles.primaryActionText}>Complete project</Text>
            </TouchableOpacity>
          </View>
        </View>
      </PageSheetModal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  projectSummary: {
    marginHorizontal: 16,
    marginTop: 6,
    marginBottom: 2,
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
    gap: 12,
  },
  statusPill: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  statusPillText: {
    fontSize: 12,
    fontWeight: "700",
  },
  dueDatePill: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  dueDatePillText: {
    fontSize: 12,
    fontWeight: "600",
  },
  projectTitle: {
    fontSize: 24,
    fontWeight: "700",
    lineHeight: 30,
  },
  projectDescription: {
    fontSize: 15,
    lineHeight: 22,
  },
  progressSection: {
    gap: 8,
  },
  progressHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  progressLabel: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  progressBar: {
    marginVertical: 0,
  },
  progressText: {
    fontSize: 14,
    fontWeight: "700",
  },
  bottomBadgesRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 2,
  },
  tabContent: {
    flex: 1,
  },
  activeTab: {
    flex: 1,
  },
  inactiveTab: {
    ...StyleSheet.absoluteFillObject,
    zIndex: -1,
  },
  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 8,
    paddingHorizontal: 16,
  },
  headerLeftContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: Platform.OS === "ios" && Platform.isPad ? 70 : 0,
  },
  headerRightContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  addIconButton: {
    justifyContent: "center",
    alignItems: "center",
    padding: 6,
  },
  uploadOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 100,
  },
  uploadCard: {
    borderRadius: 16,
    paddingVertical: 32,
    paddingHorizontal: 40,
    alignItems: "center",
    gap: 12,
  },
  uploadText: {
    fontSize: 16,
    fontWeight: "600",
  },
  completeProjectSheet: {
    padding: 20,
    gap: 4,
  },
  completeProjectIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  completeProjectTitleContainer: {
    gap: 8,
  },
  completeProjectEyebrow: {
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  completeProjectActions: {
    marginTop: 24,
    gap: 10,
  },
  completeProjectTitle: {
    fontSize: 24,
    fontWeight: "700",
    lineHeight: 30,
  },
  completeProjectSubtitle: {
    fontSize: 15,
    lineHeight: 22,
  },
  secondaryAction: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    alignItems: "center",
    borderWidth: 1,
  },
  primaryAction: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    alignItems: "center",
  },
  secondaryActionText: {
    fontSize: 16,
    fontWeight: "600",
  },
  primaryActionText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});
