import { Feather } from "@expo/vector-icons";
import type { Inventory } from "@pin/contracts/entities";
import React, { useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { PrimaryButton } from "shared/components";
import PageSheetModal from "shared/components/ui/PageSheetModal";
import { useInventoryDetails } from "src/hooks";
import { useThemeColors } from "src/hooks/useThemeColors";

interface QuantitiesProps {
  inventory: Inventory;
}

const Quantities = ({ inventory }: QuantitiesProps) => {
  const Colors = useThemeColors();
  const inputRef = useRef<TextInput>(null);
  const [direction, setDirection] = useState<number>(0);
  const [value, setValue] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [warning, setWarning] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [modalVisible, setModalVisible] = useState(false);
  const { updateInventory } = useInventoryDetails(inventory.id);

  const handlePress = (dir: number) => {
    setDirection(dir);
    setModalVisible(true);
    setTimeout(() => inputRef.current?.focus(), 300);
  };

  const handleChange = (val: string) => {
    setWarning("");
    setValue(val);
    const numericValue = Number(val);
    if (direction === -1 && inventory.quantityOnHand - numericValue < 0) {
      return setWarning("Final value must be greater than 0");
    }
  };

  const handleDismiss = () => {
    setModalVisible(false);
    setError("");
    setWarning("");
    setDirection(0);
    setValue("");
    setNotes("");
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      setError("");
      const trimmedNotes = notes.trim();
      await updateInventory({
        quantityOnHand: inventory.quantityOnHand + Number(value) * direction,
        ...(trimmedNotes ? { notes: trimmedNotes } : {}),
      });
      handleDismiss();
    } catch (e: any) {
      setError(`Error updating inventory: ${e?.message}`);
    } finally {
      setLoading(false);
    }
  };

  const hasUnitOrCost = !!(inventory.unit || inventory.costPerUnit != null);
  const costFormatted =
    inventory.costPerUnit != null
      ? `$${Number(inventory.costPerUnit).toFixed(2)}`
      : null;

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: Colors.ui.card, borderColor: Colors.ui.separator },
      ]}
    >
      <View style={styles.cards}>
        <View style={[styles.card, { borderColor: Colors.ui.separator }]}>
          <Text style={[styles.cardValue, { color: Colors.green.medium }]}>
            {inventory.quantityOnHand ?? 0}
          </Text>
          <Text style={[styles.cardLabel, { color: Colors.ui.textSecondary }]}>
            On Hand
          </Text>
        </View>
        <View style={[styles.card, { borderColor: Colors.ui.separator }]}>
          <Text style={[styles.cardValue, { color: Colors.orange.medium }]}>
            {inventory.minThreshold ?? 0}
          </Text>
          <Text style={[styles.cardLabel, { color: Colors.ui.textSecondary }]}>
            Min
          </Text>
        </View>
        <View style={[styles.card, { borderColor: Colors.ui.separator }]}>
          <Text style={[styles.cardValue, { color: Colors.ui.text }]}>
            {inventory.maxQuantityOnHand ?? 0}
          </Text>
          <Text style={[styles.cardLabel, { color: Colors.ui.textSecondary }]}>
            Max
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          style={[
            styles.action,
            {
              backgroundColor: Colors.red.light,
              borderColor: Colors.red.medium,
            },
          ]}
          onPress={() => handlePress(-1)}
        >
          <Feather name="minus" size={16} color={Colors.red.medium} />
          <Text style={[styles.actionText, { color: Colors.red.medium }]}>
            Use
          </Text>
        </Pressable>
        <Pressable
          style={[
            styles.action,
            {
              backgroundColor: Colors.green.light,
              borderColor: Colors.green.primary,
            },
          ]}
          onPress={() => handlePress(1)}
        >
          <Feather name="plus" size={16} color={Colors.green.primary} />
          <Text style={[styles.actionText, { color: Colors.green.primary }]}>
            Restock
          </Text>
        </Pressable>
      </View>

      {hasUnitOrCost && (
        <View style={[styles.footer, { borderTopColor: Colors.ui.separator }]}>
          {inventory.unit ? (
            <Text
              style={[styles.footerText, { color: Colors.ui.textSecondary }]}
            >
              Unit:{" "}
              <Text style={{ color: Colors.ui.text }}>{inventory.unit}</Text>
            </Text>
          ) : null}
          {costFormatted ? (
            <Text
              style={[styles.footerText, { color: Colors.ui.textSecondary }]}
            >
              Cost/Unit:{" "}
              <Text style={{ color: Colors.ui.text }}>{costFormatted}</Text>
            </Text>
          ) : null}
        </View>
      )}

      <PageSheetModal
        visible={modalVisible}
        onClose={handleDismiss}
        title={direction === 1 ? "Restock Inventory" : "Use Inventory"}
        showConfirmButton={false}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalContent}
        >
          <View style={styles.modalContainer}>
            <Text style={[styles.helpText, { color: Colors.ui.text }]}>
              Enter quantity to {direction === 1 ? "restock" : "use"}
            </Text>
            <TextInput
              ref={inputRef}
              style={[styles.modalInput, { color: Colors.ui.text }]}
              placeholder="0"
              placeholderTextColor={Colors.ui.textMuted}
              value={value}
              onChangeText={handleChange}
              keyboardType="numeric"
            />
            <TextInput
              style={[
                styles.notesInput,
                {
                  color: Colors.ui.text,
                  borderColor: Colors.ui.separator,
                  backgroundColor: Colors.ui.background,
                },
              ]}
              placeholder={
                direction === 1
                  ? "Notes (optional) — why are you restocking?"
                  : "Notes (optional) — what is this being used for?"
              }
              placeholderTextColor={Colors.ui.textMuted}
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
            <View style={styles.actions}>
              <PrimaryButton
                onButtonPress={handleDismiss}
                buttonText="Cancel"
                style={{ flex: 1 }}
                enabledColor={Colors.red.medium}
                disabledColor={Colors.red.light}
                disabled={loading}
              />
              <PrimaryButton
                onButtonPress={handleSave}
                buttonText="Save"
                style={{ flex: 1 }}
                enabledColor={Colors.green.primary}
                disabledColor={Colors.green.light}
                isLoading={loading}
                disabled={Boolean(warning) || loading || !value}
              />
            </View>
            {(warning || error) && (
              <View
                style={[
                  styles.message,
                  warning
                    ? {
                        backgroundColor: Colors.iconBg.orange,
                        borderColor: Colors.orange.medium,
                      }
                    : {
                        backgroundColor: Colors.iconBg.red,
                        borderColor: Colors.red.medium,
                      },
                ]}
              >
                <Text style={[styles.messageText, { color: Colors.ui.text }]}>
                  {warning || error}
                </Text>
              </View>
            )}
          </View>
        </KeyboardAvoidingView>
      </PageSheetModal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  cards: {
    flexDirection: "row",
    gap: 8,
  },
  card: {
    flex: 1,
    gap: 4,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  cardLabel: {
    textTransform: "uppercase",
    fontSize: 10,
    letterSpacing: 0.5,
  },
  cardValue: {
    fontWeight: "700",
    fontSize: 18,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
  },
  action: {
    flex: 1,
    borderWidth: 0.5,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
  },
  actionText: {
    fontWeight: "500",
  },
  footer: {
    flexDirection: "row",
    gap: 16,
    borderTopWidth: 1,
    paddingTop: 10,
  },
  footerText: {
    fontSize: 12,
  },
  modalContent: {
    flex: 1,
  },
  modalContainer: {
    width: "100%",
    padding: 25,
    alignItems: "center",
    gap: 5,
  },
  helpText: {
    fontSize: 15,
    fontWeight: "500",
  },
  modalInput: {
    fontSize: 60,
    paddingVertical: 50,
  },
  notesInput: {
    width: "100%",
    minHeight: 72,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 12,
  },
  message: {
    marginTop: 12,
    width: "100%",
    padding: 10,
    borderWidth: 0.5,
    borderRadius: 8,
  },
  messageText: {
    fontSize: 12,
  },
});

export default Quantities;
