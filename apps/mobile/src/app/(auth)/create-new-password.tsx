import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";

import { confirmResetPassword } from "services";
import type { ColorPalette } from "shared/colors";
import { PrimaryButton } from "shared/components";
import validatePassword from "shared/components/forms/validatePassword";
import { useAuth } from "src/contexts/SessionContext";
import { useThemeColors } from "src/hooks/useThemeColors";

const CreateNewPassword = () => {
  const params = useLocalSearchParams<{
    email: string;
    resetToken: string;
    newUser?: string;
  }>();
  const { signIn } = useAuth();
  const colors = useThemeColors();
  const dynamicStyles = useMemo(() => createStyles(colors), [colors]);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [allErrors, setAllErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const errors: string[] = [];

    if (newPassword) {
      const passwordValidationErrors = validatePassword(newPassword);
      if (passwordValidationErrors) {
        errors.push(...passwordValidationErrors);
      }
    }

    if (
      confirmPassword &&
      confirmPassword.length >= newPassword.length &&
      newPassword !== confirmPassword
    ) {
      errors.push("Passwords do not match");
    }

    setAllErrors(errors);
  }, [newPassword, confirmPassword]);

  const handleNewPassword = (password: string) => {
    setNewPassword(password);
  };

  const handleConfirmPassword = (password: string) => {
    setConfirmPassword(password);
  };

  const isFormValid =
    newPassword &&
    confirmPassword &&
    newPassword === confirmPassword &&
    allErrors.filter((error) => !error.includes("match")).length === 0;

  const handleReset = async () => {
    if (!isFormValid) return;

    setLoading(true);
    try {
      const response = await confirmResetPassword(
        params.email,
        newPassword,
        params.resetToken,
      );
      if (
        response.data?.accessToken &&
        response.data.refreshToken &&
        response.data.user &&
        response.data.tenant
      ) {
        const { accessToken, refreshToken, user, tenant } = response.data;

        await signIn(accessToken, refreshToken, user, tenant);
      } else {
        console.error("Password reset failed:", response.error);
      }
    } catch (error) {
      console.error("Error resetting password:", error);
    } finally {
      setLoading(false);
    }
  };
  return (
    <View style={dynamicStyles.content}>
      <View style={styles.headlineContainer}>
        <Text style={dynamicStyles.welcomeText}>Create new password</Text>
        <Text style={dynamicStyles.welcomeMessage}>
          Password must be at least 8 characters and contain at least one or
          more letters and numbers.
        </Text>
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={[
            dynamicStyles.input,
            allErrors.some((error) => !error.includes("match")) &&
              dynamicStyles.inputError,
          ]}
          placeholder="New password"
          placeholderTextColor={colors.gray.medium}
          value={newPassword}
          onChangeText={handleNewPassword}
          secureTextEntry
          autoCapitalize="none"
          textContentType="newPassword"
        />
        <TextInput
          style={[
            dynamicStyles.input,
            allErrors.some((error) => error.includes("match")) &&
              dynamicStyles.inputError,
          ]}
          placeholder="Confirm password"
          placeholderTextColor={colors.gray.medium}
          value={confirmPassword}
          onChangeText={handleConfirmPassword}
          secureTextEntry
          autoCapitalize="none"
          textContentType="newPassword"
        />

        {allErrors.length > 0 && (
          <View style={styles.errorContainer}>
            {allErrors.map((error, index) => (
              <Text key={index} style={dynamicStyles.errorText}>
                {error}
              </Text>
            ))}
          </View>
        )}
      </View>

      <PrimaryButton
        onButtonPress={handleReset}
        buttonText={
          params?.newUser === "true" ? "Create new password" : "Reset password"
        }
        disabled={loading || !isFormValid}
        isLoading={loading}
        enabledColor="black"
        style={styles.submitButton}
      />
    </View>
  );
};

export default CreateNewPassword;

const styles = StyleSheet.create({
  headlineContainer: {
    gap: 8,
    marginBottom: 30,
    marginTop: 20,
  },
  inputContainer: {
    gap: 16,
    marginBottom: 34,
    marginTop: 8,
  },
  errorContainer: {
    marginTop: -8,
    marginBottom: 8,
  },
  submitButton: {
    marginBottom: 16,
  },
});

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    content: {
      backgroundColor: colors.white,
      flex: 1,
      paddingHorizontal: 24,
    },
    welcomeText: {
      fontSize: 28,
      fontWeight: "600",
      color: colors.gray.darkest,
    },
    welcomeMessage: {
      color: colors.gray.dark,
      fontSize: 16,
      fontWeight: "400",
    },
    input: {
      backgroundColor: colors.gray.lightest,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 16,
      fontSize: 16,
      color: colors.black,
      borderWidth: 1,
      borderColor: "transparent",
    },
    inputError: {
      borderColor: colors.red.medium,
      backgroundColor: colors.red.lightest,
    },
    errorText: {
      color: colors.red.medium,
      fontSize: 14,
      marginLeft: 4,
    },
  });
