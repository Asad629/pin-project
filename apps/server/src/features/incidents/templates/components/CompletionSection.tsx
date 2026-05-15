import { getFullName } from "@/utils/name";
import { Text, View } from "@react-pdf/renderer";
import type { IncidentWithDetails } from "../types";
import { C, s } from "./styles";

interface CompletionSectionProps {
  completion: NonNullable<IncidentWithDetails["completion"]>;
}

function formatDate(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function CompletionSection({ completion }: CompletionSectionProps) {
  return (
    <View>
      <Text style={s.sectionTitle}>Incident Closure</Text>
      <View style={s.row}>
        <View style={s.col2}>
          <Text style={s.label}>Closed By</Text>
          <Text style={s.value}>{getFullName(completion.completedBy)}</Text>
        </View>
        <View style={s.col2}>
          <Text style={s.label}>Closed At</Text>
          <Text style={s.value}>{formatDate(completion.completedAt)}</Text>
        </View>
      </View>
      {completion.noteContent && (
        <View style={{ marginTop: 4 }}>
          <Text style={s.label}>Closure Note</Text>
          <Text style={{ fontSize: 10, color: C.gray.darker, lineHeight: 1.5 }}>
            {completion.noteContent}
          </Text>
        </View>
      )}
    </View>
  );
}
