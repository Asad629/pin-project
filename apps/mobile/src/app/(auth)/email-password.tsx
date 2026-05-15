import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { loginUser, selectTenant } from "services";
import type { ColorPalette } from "shared/colors";
import { PrimaryButton } from "shared/components";
import { validateEmail } from "shared/utils";
import { useAuth } from "src/contexts/SessionContext";
import { useThemeColors } from "src/hooks/useThemeColors";

export default function EmailPasswordScreen() {
  const router = useRouter();
  const { signIn } = useAuth();
  const colors = useThemeColors();
  const dynamicStyles = useMemo(() => createStyles(colors), [colors]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectionToken, setSelectionToken] = useState("");
  const [orgOptions, setOrgOptions] = useState<
    Array<{ id: string; code: string; name: string; logoUrl?: string | null }>
  >([]);

  const handleEmailChange = (value: string) => {
    setEmail(value);
    if (error) setError("");
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    if (error) setError("");
  };

  const handleLogin = async () => {
    if (!email.trim() || !validateEmail(email)) {
      setError("Please enter a valid email address");
      return;
    }
    if (!password) {
      setError("Please enter your password");
      return;
    }

    setIsLoading(true);
    setError("");

    const response = await loginUser(email, password);

    if (response.data?.requiresTenantSelection) {
      setSelectionToken(response.data.selectionToken || "");
      setOrgOptions(response.data.tenants || []);
    } else if (
      response.data?.accessToken &&
      response.data.refreshToken &&
      response.data.user &&
      response.data.tenant
    ) {
      const { accessToken, refreshToken, user, tenant } = response.data;
      await signIn(accessToken, refreshToken, user, tenant);
    } else if (response.code === "PASSWORD_NOT_SET") {
      router.push({
        pathname: "/(auth)/otp",
        params: { email, newUser: "true" },
      });
    } else {
      setError(response.error || "Login failed. Please try again.");
    }

    setIsLoading(false);
  };

  const handleOrgSelection = async (tenantId: string) => {
    setIsLoading(true);
    setError("");

    const response = await selectTenant(selectionToken, tenantId);
    if (
      response.data?.accessToken &&
      response.data.refreshToken &&
      response.data.user &&
      response.data.tenant
    ) {
      const { accessToken, refreshToken, user, tenant } = response.data;
      await signIn(accessToken, refreshToken, user, tenant);
    } else {
      setError(response.error || "Failed to select organization");
    }

    setIsLoading(false);
  };

  const isValidForm =
    email.trim() && validateEmail(email) && password.length > 0;

  return (
    <View style={dynamicStyles.content}>
      <View style={styles.headlineContainer}>
        <Text style={dynamicStyles.headlineText}>Sign in to your account</Text>
      </View>

      {orgOptions.length > 0 ? (
        <View style={styles.inputContainer}>
          {orgOptions.map((org) => (
            <TouchableOpacity
              key={org.id}
              style={dynamicStyles.orgButton}
              disabled={isLoading}
              onPress={() => handleOrgSelection(org.id)}
            >
              <Text style={dynamicStyles.orgName}>{org.name}</Text>
              <Text style={dynamicStyles.orgCode}>{org.code}</Text>
            </TouchableOpacity>
          ))}
          {error ? (
            <View style={styles.errorContainer}>
              <Text style={dynamicStyles.errorText}>{error}</Text>
            </View>
          ) : null}
        </View>
      ) : (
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

          <TextInput
            style={[dynamicStyles.input, error && dynamicStyles.inputError]}
            placeholder="Password"
            placeholderTextColor={colors.gray.medium}
            value={password}
            onChangeText={handlePasswordChange}
            secureTextEntry
            autoCapitalize="none"
            textContentType="password"
          />

          {error ? (
            <View style={styles.errorContainer}>
              <Text style={dynamicStyles.errorText}>{error}</Text>
            </View>
          ) : null}
        </View>
      )}

      {orgOptions.length === 0 ? (
        <>
          <PrimaryButton
            onButtonPress={handleLogin}
            buttonText="Sign In"
            disabled={!isValidForm}
            isLoading={isLoading}
            enabledColor="black"
            style={styles.button}
          />

          <TouchableOpacity
            style={styles.forgotPasswordButton}
            onPress={() => router.push("/(auth)/forgot-password")}
          >
            <Text style={dynamicStyles.forgotPasswordText}>
              Forgot password?
            </Text>
          </TouchableOpacity>
        </>
      ) : null}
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
  forgotPasswordButton: {
    alignSelf: "center",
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
    forgotPasswordText: {
      fontSize: 15,
      fontWeight: "500",
      color: colors.gray.darkest,
    },
    orgButton: {
      backgroundColor: colors.gray.lightest,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 14,
      borderWidth: 1,
      borderColor: colors.gray.light,
    },
    orgName: {
      fontSize: 16,
      fontWeight: "600",
      color: colors.gray.darkest,
    },
    orgCode: {
      marginTop: 2,
      fontSize: 13,
      color: colors.gray.medium,
    },
  });
