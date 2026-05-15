import { Feather } from "@expo/vector-icons";
import type { EmergencyContact } from "@pin/contracts/entities";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import {
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { extractErrorMessage } from "services/api/client";
import { Spinner } from "shared/components";
import { toast } from "sonner-native";
import useLocationDetails from "src/hooks/locations/useLocationDetails";
import { useThemeColors } from "src/hooks/useThemeColors";

export default function EmergencyContactsScreen() {
  const { id: locationId } = useLocalSearchParams<{ id: string }>();
  const Colors = useThemeColors();
  const router = useRouter();
  const {
    data: location,
    isLoading,
    deleteEmergencyContact,
  } = useLocationDetails(locationId);

  const navigateToForm = (contact?: EmergencyContact) => {
    const query = new URLSearchParams();
    if (contact) {
      query.set("contactId", contact.id);
      if (contact.name) query.set("contactName", contact.name);
      if (contact.title) query.set("contactTitle", contact.title);
      if (contact.phone) query.set("contactPhone", contact.phone);
      if (contact.email) query.set("contactEmail", contact.email);
    }
    const qs = query.toString();
    router.push(
      `/locations/${locationId}/emergency-contact-form${qs ? `?${qs}` : ""}` as never,
    );
  };

  const handleDelete = (contact: EmergencyContact) => {
    Alert.alert("Delete Contact", `Remove ${contact.name || "this contact"}?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteEmergencyContact(contact.id);
            toast.success("Contact removed");
          } catch (error) {
            toast.error(extractErrorMessage(error, "Failed to delete contact"));
          }
        },
      },
    ]);
  };

  const handlePhonePress = (phone: string) => {
    Linking.openURL(`tel:${phone}`).catch(() => {});
  };

  const handleEmailPress = (email: string) => {
    Linking.openURL(`mailto:${email}`).catch(() => {});
  };

  if (isLoading) return <Spinner />;

  const contacts = location?.emergencyContacts || [];

  return (
    <>
      <Stack.Screen
        options={{
          title: "Emergency Contacts",
          headerRight: () => (
            <TouchableOpacity onPress={() => navigateToForm()} hitSlop={8}>
              <Feather name="plus" size={22} color={Colors.blue.medium} />
            </TouchableOpacity>
          ),
        }}
      />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        style={[styles.container, { backgroundColor: Colors.ui.background }]}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {contacts.length === 0 && (
          <View style={styles.emptyState}>
            <Feather name="users" size={36} color={Colors.ui.textSecondary} />
            <Text style={[styles.emptyTitle, { color: Colors.ui.text }]}>
              No Emergency Contacts
            </Text>
            <Text
              style={[styles.emptySubtitle, { color: Colors.ui.textSecondary }]}
            >
              Tap + to add a contact
            </Text>
          </View>
        )}

        {contacts.length > 0 && (
          <View style={[styles.listCard, { backgroundColor: Colors.ui.card }]}>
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
                  <View style={styles.contactInfo}>
                    <Text
                      style={[styles.contactName, { color: Colors.ui.text }]}
                    >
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
                      <TouchableOpacity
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
                      </TouchableOpacity>
                    )}
                    {contact.email && (
                      <TouchableOpacity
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
                      </TouchableOpacity>
                    )}
                  </View>
                  <View style={styles.actions}>
                    <TouchableOpacity
                      onPress={() => navigateToForm(contact)}
                      hitSlop={8}
                    >
                      <Feather
                        name="edit-2"
                        size={16}
                        color={Colors.ui.textSecondary}
                      />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleDelete(contact)}
                      hitSlop={8}
                    >
                      <Feather
                        name="trash-2"
                        size={16}
                        color={Colors.red?.medium || "#EF4444"}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  contentContainer: { padding: 16, paddingBottom: 100 },
  emptyState: { alignItems: "center", paddingVertical: 64, gap: 8 },
  emptyTitle: { fontSize: 17, fontWeight: "600", marginTop: 4 },
  emptySubtitle: { fontSize: 15 },
  listCard: { borderRadius: 10, overflow: "hidden" },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: 16 },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  contactInfo: { flex: 1, gap: 2 },
  contactName: { fontSize: 16, fontWeight: "500" },
  contactTitle: { fontSize: 14 },
  linkRow: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 5,
    marginTop: 2,
  },
  contactLink: { fontSize: 14 },
  actions: { flexDirection: "row", gap: 16 },
});
