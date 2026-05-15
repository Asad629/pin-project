import { getFullName } from "@/utils/name";
import { StyleSheet, Text, View } from "@react-pdf/renderer";
import type { PinWithDetails } from "../types";
import { C, s } from "./styles";

type ChecklistItem = PinWithDetails["checklistItems"][number];

interface ChecklistSectionProps {
  items: ChecklistItem[];
}

const styles = StyleSheet.create({
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
    paddingHorizontal: 6,
    borderBottomWidth: 0.5,
    borderBottomColor: C.gray.light,
  },
  checkbox: {
    width: 12,
    height: 12,
    borderWidth: 1,
    borderRadius: 2,
    marginRight: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  checkmark: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: "#FFFFFF",
  },
  content: {
    flex: 1,
  },
  itemText: {
    fontSize: 9,
    color: C.gray.darkest,
  },
  completedText: {
    textDecoration: "line-through",
    color: C.gray.medium,
  },
  metaText: {
    fontSize: 7,
    color: C.gray.medium,
    marginTop: 2,
  },
});

function formatDate(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function ChecklistSection({ items }: ChecklistSectionProps) {
  if (items.length === 0) return null;

  const completedCount = items.filter((i) => i.done).length;

  return (
    <View>
      <Text style={s.sectionTitle}>
        Checklist ({completedCount}/{items.length})
      </Text>
      {items.map((item) => (
        <View key={item.id} style={styles.itemRow}>
          <View
            style={[
              styles.checkbox,
              {
                borderColor: item.done ? "#2E7D33" : C.gray.light,
                backgroundColor: item.done ? "#2E7D33" : "transparent",
              },
            ]}
          >
            {item.done && <Text style={styles.checkmark}>✓</Text>}
          </View>
          <View style={styles.content}>
            <Text
              style={[styles.itemText, item.done ? styles.completedText : {}]}
            >
              {item.text}
            </Text>
            {item.done && item.modifier && (
              <Text style={styles.metaText}>
                {getFullName(item.modifier)} · {formatDate(item.updatedAt)}
              </Text>
            )}
          </View>
        </View>
      ))}
    </View>
  );
}
