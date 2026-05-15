import { Feather } from "@expo/vector-icons";
import type { EmergencyContact } from "@pin/contracts/entities";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

interface EmergencyContactsListProps {
  contacts: EmergencyContact[];
}

export default function EmergencyContactsList({
  contacts,
}: EmergencyContactsListProps) {
  const Colors = useThemeColors();

  const handlePhonePress = (phone: string) => {
    Linking.openURL(`tel:${phone}`).catch(() => {});
  };

  const handleEmailPress = (email: string) => {
    Linking.openURL(`mailto:${email}`).catch(() => {});
  };

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: Colors.ui.text }]}>
        Emergency Contacts
      </Text>
      <View style={[styles.card, { backgroundColor: Colors.ui.card }]}>
        {contacts.length > 0 ? (
          <>
            {contacts.map((contact, index) => (
              <View key={contact.id}>
                {index > 0 && (
                  <View
                    style={[
                      styles.divider,
                      { backgroundColor: Colors.ui.border },
                    ]}
                  />
                )}
                <View style={styles.contactRow}>
                  <Text style={[styles.contactName, { color: Colors.ui.text }]}>
                    {contact.name || "Unnamed Contact"}
                  </Text>
                  {contact.title && (
                    <Text
                      style={[
                        styles.contactTitle,
                        { color: Colors.ui.textSecondary },
                      ]}
                    >
                      {contact.title}
                    </Text>
                  )}
                  {contact.phone && (
                    <Pressable
                      onPress={() => handlePhonePress(contact.phone!)}
                      style={styles.linkRow}
                    >
                      <Feather
                        name="phone"
                        size={13}
                        color={Colors.blue.medium}
                      />
                      <Text
                        style={[
                          styles.contactLink,
                          { color: Colors.blue.medium },
                        ]}
                      >
                        {contact.phone}
                      </Text>
                    </Pressable>
                  )}
                  {contact.email && (
                    <Pressable
                      onPress={() => handleEmailPress(contact.email!)}
                      style={styles.linkRow}
                    >
                      <Feather
                        name="mail"
                        size={13}
                        color={Colors.blue.medium}
                      />
                      <Text
                        style={[
                          styles.contactLink,
                          { color: Colors.blue.medium },
                        ]}
                      >
                        {contact.email}
                      </Text>
                    </Pressable>
                  )}
                </View>
              </View>
            ))}
          </>
        ) : (
          <View style={styles.emptyState}>
            <Text
              style={[styles.emptyText, { color: Colors.ui.textSecondary }]}
            >
              No emergency contacts
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 8 },
  sectionTitle: { fontSize: 14, fontWeight: "500" },
  card: { borderRadius: 10, paddingVertical: 8, paddingHorizontal: 16 },
  divider: { height: StyleSheet.hairlineWidth },
  contactRow: { gap: 2, paddingVertical: 10 },
  contactName: { fontSize: 15, fontWeight: "500" },
  contactTitle: { fontSize: 13 },
  linkRow: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 5,
    marginTop: 2,
  },
  contactLink: { fontSize: 13 },
  emptyState: { paddingVertical: 24, alignItems: "center" },
  emptyText: { fontSize: 14 },
});
