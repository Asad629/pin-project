import { useLocalSearchParams } from "expo-router";
import { usePinDetails } from "hooks";
import React, { useCallback, useRef, useState } from "react";
import { Spinner } from "shared/components";
import type { UpdateScope } from "shared/components/modals";
import {
  RecurringScopeModal,
  formatInstanceDate,
  getEditScopeOptions,
} from "shared/components/modals";
import FollowersPicker from "shared/components/screens/FollowersPicker";
import { useUserProfile } from "stores";

export default function FollowersScreen() {
  const { id: pinId } = useLocalSearchParams<{ id: string }>();
  const userProfile = useUserProfile();
  const { pin: pinDetails, updateFollowers } = usePinDetails(pinId);

  const [isSaving, setIsSaving] = useState(false);
  const [showRecurringModal, setShowRecurringModal] = useState(false);
  const [pendingIds, setPendingIds] = useState<string[]>([]);
  const resolveRef = useRef<(() => void) | null>(null);

  const followers = pinDetails?.followers || [];
  const isChildRecurringPin = !!pinDetails?.recurrenceId;
  const initialFollowerIds = followers.map((f) => f.id);
  const disabledUserIds = [userProfile.id, pinDetails?.assigneeId].filter(
    Boolean,
  ) as string[];

  const handleSave = useCallback(
    async (selectedIds: string[]) => {
      if (isChildRecurringPin) {
        setPendingIds(selectedIds);
        setShowRecurringModal(true);
        return new Promise<void>((resolve) => {
          resolveRef.current = resolve;
        });
      }

      setIsSaving(true);
      try {
        await updateFollowers({ pinId, followerIds: selectedIds });
      } catch (error) {
        console.error("Error updating followers:", error);
      } finally {
        setIsSaving(false);
      }
    },
    [isChildRecurringPin, pinId, updateFollowers],
  );

  const handleRecurringConfirm = useCallback(
    async (scope: UpdateScope) => {
      setShowRecurringModal(false);
      setIsSaving(true);
      try {
        await updateFollowers({
          pinId,
          followerIds: pendingIds,
          updateScope: scope,
        });
      } catch (error) {
        console.error("Error updating followers:", error);
      } finally {
        setIsSaving(false);
        setPendingIds([]);
        resolveRef.current?.();
        resolveRef.current = null;
      }
    },
    [pinId, pendingIds, updateFollowers],
  );

  const handleRecurringCancel = useCallback(() => {
    setShowRecurringModal(false);
    setPendingIds([]);
    resolveRef.current?.();
    resolveRef.current = null;
  }, []);

  if (!pinDetails) return <Spinner />;

  return (
    <>
      <FollowersPicker
        mode="edit"
        initialFollowerIds={initialFollowerIds}
        disabledUserIds={disabledUserIds}
        onSave={handleSave}
        isSaving={isSaving}
      />
      {isChildRecurringPin && pinDetails.dueDateTime && (
        <RecurringScopeModal
          visible={showRecurringModal}
          onCancel={handleRecurringCancel}
          onConfirm={handleRecurringConfirm}
          title="Edit Recurring Pin"
          subtitle="Choose which instances to edit"
          contextTitle="Editing followers"
          contextDescription="Follower selection changes will be applied to the instances you choose."
          options={getEditScopeOptions(
            formatInstanceDate(pinDetails.dueDateTime),
          )}
          infoText="Past instances will not be affected by your changes"
          confirmButtonText="Update"
        />
      )}
    </>
  );
}
