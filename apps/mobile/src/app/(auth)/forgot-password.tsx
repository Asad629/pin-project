import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";

import { initializeResetPassword } from "services";
import type { ColorPalette } from "shared/colors";
import { PrimaryButton } from "shared/components";
import { validateEmail } from "shared/utils";
import { useThemeColors } from "src/hooks/useThemeColors";

const ForgotPassword = () => {
  const router = useRouter();
  const colors = useThemeColors();
  const dynamicStyles = useMemo(() => createStyles(colors), [colors]);
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [emailError, setEmailError] = useState("");

  const handleEmailChange = (text: string) => {
    setEmail(text);
    if (emailError) {
      setEmailError("");
    }
  };

  const handleEmail = async () => {
    if (!email.trim()) {
      setEmailError("Email is required");
      return;
    }

    if (!validateEmail(email)) {
      setEmailError("Please enter a valid email address");
      return;
    }

    setIsLoading(true);
    setEmailError("");

    try {
      const response = await initializeResetPassword(email);

      if (!response.error) {
        router.push({
          pathname: "/(auth)/otp",
          params: { email },
        });
      } else {
        setEmailError(response.error);
      }
    } catch (error) {
      console.log("Error in handleEmail:", error);
      setEmailError("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const isEmailValid = email.trim() && validateEmail(email);

  return (
    <View style={dynamicStyles.content}>
      <View style={styles.headlineContainer}>
        <Text style={dynamicStyles.ForgotPasswordText}>Forgot password?</Text>
        <Text style={dynamicStyles.ForgotPasswordMessage}>
          Enter your email and we&apos;ll send you a verification code to reset
          your password.
        </Text>
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={[dynamicStyles.input, emailError && dynamicStyles.inputError]}
          placeholder="Email address"
          placeholderTextColor={colors.gray.medium}
          value={email}
          onChangeText={handleEmailChange}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          textContentType="emailAddress"
        />

        {emailError && (
          <View style={styles.errorContainer}>
            <Text style={dynamicStyles.errorText}>{emailError}</Text>
          </View>
        )}
      </View>

      <PrimaryButton
        onButtonPress={handleEmail}
        buttonText="Continue"
        disabled={!isEmailValid || isLoading}
        isLoading={isLoading}
        enabledColor="black"
        style={styles.continueButton}
      />
    </View>
  );
};

export default ForgotPassword;

const styles = StyleSheet.create({
  headlineContainer: {
    gap: 8,
    marginBottom: 30,
    marginTop: 20,
  },
  inputContainer: {
    gap: 16,
    marginBottom: 34,
  },
  errorContainer: {
    marginTop: -8,
    marginBottom: 8,
  },
  continueButton: {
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
    ForgotPasswordText: {
      fontSize: 28,
      fontWeight: "600",
      color: colors.gray.darkest,
    },
    ForgotPasswordMessage: {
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
