import { Image, StyleSheet, Text, View } from "@react-pdf/renderer";
import { C } from "./styles";

interface HeaderProps {
  tenantName: string;
  tenantLogoUrl: string | null;
  reportTitle: string;
  referenceLabel: string;
  referenceValue: string;
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logo: {
    width: 36,
    height: 36,
    objectFit: "contain",
  },
  title: {
    fontSize: 18,
    fontFamily: "Helvetica-Bold",
    color: C.gray.darkest,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 9,
    color: C.gray.medium,
    marginTop: 2,
  },
  refContainer: {
    backgroundColor: C.gray.lightest,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: C.gray.light,
  },
  refLabel: {
    fontSize: 7,
    fontFamily: "Helvetica-Bold",
    color: C.gray.medium,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  refValue: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: C.gray.darkest,
    marginTop: 1,
  },
  rule: {
    borderBottomWidth: 2,
    borderBottomColor: C.gray.darkest,
    marginTop: 12,
  },
});

export function Header({
  tenantName,
  tenantLogoUrl,
  reportTitle,
  referenceLabel,
  referenceValue,
}: HeaderProps) {
  return (
    <View>
      <View style={styles.header}>
        <View style={styles.left}>
          {tenantLogoUrl && <Image src={tenantLogoUrl} style={styles.logo} />}
          <View>
            <Text style={styles.title}>{reportTitle}</Text>
            <Text style={styles.subtitle}>{tenantName}</Text>
          </View>
        </View>
        <View style={styles.refContainer}>
          <Text style={styles.refLabel}>{referenceLabel}</Text>
          <Text style={styles.refValue}>{referenceValue}</Text>
        </View>
      </View>
      <View style={styles.rule} />
    </View>
  );
}
