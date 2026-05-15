import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useMemo } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import type { ColorPalette } from "shared/colors";
import Divider from "shared/components/ui/Divider";
import PageSheetModal from "shared/components/ui/PageSheetModal";
import { useThemeColors } from "src/hooks/useThemeColors";

interface IncidentOption {
  id: string;
  name: string;
  caseId?: string;
}

interface OverlappingIncidentModalProps {
  isVisible: boolean;
  onDismiss: () => void;
  incidents: IncidentOption[];
  onSelect: (id: string) => void;
}

const OverlappingIncidentModal = ({
  isVisible,
  onDismiss,
  incidents,
  onSelect,
}: OverlappingIncidentModalProps) => {
  const colors = useThemeColors();
  const dynamicStyles = useMemo(() => createStyles(colors), [colors]);

  const renderItem = ({ item }: { item: IncidentOption }) => (
    <TouchableOpacity
      key={item.id}
      style={styles.row}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onSelect(item.id);
        onDismiss();
      }}
    >
      <MaterialCommunityIcons
        name="shield-half-full"
        size={22}
        color={colors.red.medium}
      />
      <View style={styles.content}>
        <Text style={dynamicStyles.name} numberOfLines={2}>
          {item.name}
        </Text>
        {item.caseId && (
          <Text style={dynamicStyles.caseId} numberOfLines={1}>
            {item.caseId}
          </Text>
        )}
      </View>
      <Ionicons name="chevron-forward" size={16} color={colors.gray.medium} />
    </TouchableOpacity>
  );

  return (
    <PageSheetModal
      visible={isVisible}
      onClose={onDismiss}
      title="Select Incident"
      showConfirmButton={false}
    >
      <View style={dynamicStyles.subtitleContainer}>
        <Text style={dynamicStyles.subtitle}>
          {incidents.length} incidents found at this location
        </Text>
      </View>

      <FlatList
        data={incidents}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <Divider />}
        contentContainerStyle={styles.listContent}
        style={styles.list}
      />
    </PageSheetModal>
  );
};

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 50,
  },
  row: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: "center",
    gap: 12,
    flexDirection: "row",
    overflow: "hidden",
  },
  content: {
    flex: 1,
  },
});

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    subtitleContainer: {
      paddingHorizontal: 20,
      paddingVertical: 12,
      backgroundColor: colors.blue.lightest,
    },
    subtitle: {
      fontSize: 13,
      color: colors.gray.dark,
      fontWeight: "500",
      textAlign: "center",
    },
    name: {
      fontSize: 16,
      fontWeight: "500",
      marginBottom: 2,
      color: colors.gray.darkest,
    },
    caseId: {
      fontSize: 12,
      color: colors.gray.medium,
    },
  });

export default OverlappingIncidentModal;
