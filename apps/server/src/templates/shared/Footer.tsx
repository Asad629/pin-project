import { StyleSheet, Text, View } from "@react-pdf/renderer";
import { C } from "./styles";

interface FooterProps {
  tenantName: string;
  generatedAt: Date;
}

const styles = StyleSheet.create({
  footer: {
    position: "absolute",
    bottom: 20,
    left: 40,
    right: 40,
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 0.5,
    borderTopColor: C.gray.light,
    paddingTop: 6,
  },
  text: {
    fontSize: 7,
    color: C.gray.medium,
  },
});

export function Footer({ tenantName, generatedAt }: FooterProps) {
  const dateStr = generatedAt.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <View style={styles.footer} fixed>
      <Text style={styles.text}>CONFIDENTIAL | {tenantName}</Text>
      <Text style={styles.text}>Generated {dateStr}</Text>
      <Text
        style={styles.text}
        render={({ pageNumber, totalPages }) =>
          `Page ${pageNumber} of ${totalPages}`
        }
      />
    </View>
  );
}
