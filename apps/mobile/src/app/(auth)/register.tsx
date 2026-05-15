import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";

import { checkEmail } from "services";
import type { ColorPalette } from "shared/colors";
import { PrimaryButton } from "shared/components";
import { validateEmail } from "shared/utils";
import { useThemeColors } from "src/hooks/useThemeColors";

export default function RegisterScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const dynamicStyles = useMemo(() => createStyles(colors), [colors]);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleEmailChange = (value: string) => {
    setEmail(value);
    if (error) setError("");
  };

  const handleContinue = async () => {
    if (!email.trim() || !validateEmail(email)) {
      setError("Please enter a valid email address");
      return;
    }

    setIsLoading(true);
    setError("");

    const response = await checkEmail(email);

    if (response.data) {
      if (response.data.hasPassword) {
        setError(
          "This account already has a password. Please sign in instead.",
        );
      } else {
        router.push({
          pathname: "/(auth)/otp",
          params: { email, newUser: "true" },
        });
      }
    } else {
      setError(response.error || "Email not found");
    }

    setIsLoading(false);
  };

  const isValidEmail = email.trim() && validateEmail(email);

  return (
    <View style={dynamicStyles.content}>
      <View style={styles.headlineContainer}>
        <Text style={dynamicStyles.headlineText}>Set up your account</Text>
        <Text style={dynamicStyles.subtitleText}>
          Enter the email your organization registered you with.
        </Text>
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={[dynamicStyles.input, error && dynamicStyles.inputError]}
          placeholder="Email address"
          placeholderTextColor={colors.gray.medium}
          value={email}
          onChangeText={handleEmailChange}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          textContentType="emailAddress"
          autoFocus
        />

        {error ? (
          <View style={styles.errorContainer}>
            <Text style={dynamicStyles.errorText}>{error}</Text>
          </View>
        ) : null}
      </View>

      <PrimaryButton
        onButtonPress={handleContinue}
        buttonText="Continue"
        disabled={!isValidEmail}
        isLoading={isLoading}
        enabledColor="black"
        style={styles.button}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  headlineContainer: {
    gap: 8,
    marginBottom: 30,
    marginTop: 20,
  },
  inputContainer: {
    gap: 16,
    marginBottom: 24,
    marginTop: 8,
  },
  errorContainer: {
    marginTop: -8,
    marginBottom: 8,
  },
  button: {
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
    headlineText: {
      fontSize: 28,
      fontWeight: "600",
      color: colors.gray.darkest,
    },
    subtitleText: {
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
