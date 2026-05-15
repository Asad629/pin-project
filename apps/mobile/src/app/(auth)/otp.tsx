import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  CodeField,
  Cursor,
  useBlurOnFulfill,
  useClearByFocusCell,
} from "react-native-confirmation-code-field";

import { initializeResetPassword, verifyResetToken } from "services";
import type { ColorPalette } from "shared/colors";
import { HeaderLeft } from "shared/components";
import { useThemeColors } from "src/hooks/useThemeColors";

const CELL_COUNT = 6;

const Otp = () => {
  const router = useRouter();
  const params = useLocalSearchParams<{ email: string; newUser?: string }>();
  const colors = useThemeColors();
  const dynamicStyles = useMemo(() => createStyles(colors), [colors]);
  const [code, setCode] = useState("");
  const [isResendLoading, setIsResendLoading] = useState(false);
  const [hasResent, setHasResent] = useState(false);
  const [resendError, setResendError] = useState("");
  const [verificationError, setVerificationError] = useState("");
  const [hasDigitError, setHasDigitError] = useState(false);

  const ref = useBlurOnFulfill({ value: code, cellCount: CELL_COUNT });
  const [props, getCellOnLayoutHandler] = useClearByFocusCell({
    value: code,
    setValue: setCode,
  });

  const verifyToken = async (token: string) => {
    setVerificationError("");

    try {
      const result = await verifyResetToken(params.email, token);

      if (!result.error) {
        router.push({
          pathname: "/(auth)/create-new-password",
          params: {
            email: params.email,
            newUser: params.newUser || "false",
            resetToken: token,
          },
        });
      } else {
        setVerificationError(result.error);
        setHasDigitError(true);
      }
    } catch {
      setVerificationError("Failed to verify code. Please try again.");
      setHasDigitError(true);
    }
  };

  useEffect(() => {
    if (code.length === CELL_COUNT) {
      verifyToken(code);
    }
  }, [code]);

  const handleCodeChange = (text: string) => {
    if (hasDigitError) {
      setVerificationError("");
      setHasDigitError(false);
    }
    setCode(text);
  };

  const handleResendCode = async () => {
    if (hasResent || isResendLoading) return;

    setIsResendLoading(true);
    setResendError("");

    try {
      const response = await initializeResetPassword(params.email);

      if (!response.error) {
        setHasResent(true);
      } else {
        setResendError(response.error);
      }
    } catch (error) {
      console.log("Error in handleResendCode:", error);
      setResendError("An error occurred. Please try again.");
    } finally {
      setIsResendLoading(false);
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: "",
          headerShadowVisible: false,
          headerLeft: () => <HeaderLeft onPress={() => router.back()} />,
          headerRight: () => (
            <TouchableOpacity
              onPress={handleResendCode}
              disabled={hasResent || isResendLoading}
              style={{
                paddingHorizontal: 8,
                paddingVertical: 4,
                opacity: hasResent || isResendLoading ? 0.5 : 1,
              }}
            >
              {isResendLoading ? (
                <ActivityIndicator size="small" color={colors.gray.dark} />
              ) : (
                <Text
                  style={{
                    color: hasResent ? colors.gray.dark : colors.black,
                    fontSize: 16,
                    fontWeight: "500",
                  }}
                >
                  {hasResent ? "Sent" : "Resend"}
                </Text>
              )}
            </TouchableOpacity>
          ),
        }}
      />

      <View style={dynamicStyles.container}>
        <View style={styles.headlineContainer}>
          <Text style={dynamicStyles.enterDigitsText}>Enter 6-digit code</Text>
          <Text style={dynamicStyles.enterDigitsMessage}>
            Enter the code we just sent to{" "}
            <Text style={{ color: colors.gray.darkest }}>
              {maskEmail(params?.email)}.
            </Text>{" "}
            The code will expire in 15 minutes.
          </Text>
        </View>

        <View style={styles.inputAndErrorContainer}>
          <CodeField
            ref={ref}
            {...props}
            value={code}
            onChangeText={handleCodeChange}
            cellCount={CELL_COUNT}
            rootStyle={styles.codeFieldRoot}
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            renderCell={({ index, symbol, isFocused }) => (
              <View
                key={index}
                style={[
                  styles.cellRoot,
                  isFocused && styles.focusCell,
                  hasDigitError && styles.errorCell,
                ]}
                onLayout={getCellOnLayoutHandler(index)}
              >
                <Text style={dynamicStyles.cellText}>
                  {symbol || (isFocused ? <Cursor /> : null)}
                </Text>
              </View>
            )}
          />
          {verificationError ? (
            <Text style={styles.errorText}>{verificationError}</Text>
          ) : null}
          {resendError ? (
            <Text style={styles.errorText}>{resendError}</Text>
          ) : null}
        </View>
      </View>
    </>
  );
};

export default Otp;

function maskEmail(email: string): string {
  if (!email) {
    return "";
  }
  const [username, domain] = email.split("@");
  const maskedUsername = username.charAt(0) + "*".repeat(username.length - 1);
  return maskedUsername + "@" + domain;
}

const styles = StyleSheet.create({
  headlineContainer: {
    marginTop: 20,
    gap: 8,
    marginBottom: 30,
  },
  inputAndErrorContainer: {
    gap: 12,
  },
  errorText: {
    color: "red",
  },
  codeFieldRoot: {
    marginTop: 20,
    marginLeft: "auto",
    marginRight: "auto",
    gap: 20,
  },
  cellRoot: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    borderBottomColor: "#ccc",
    borderBottomWidth: 1,
  },
  focusCell: {
    paddingBottom: 4,
    borderBottomColor: "#000",
    borderBottomWidth: 2,
  },
  errorCell: {
    borderBottomColor: "#FF0000",
    borderBottomWidth: 2,
  },
});

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.white,
      paddingHorizontal: 20,
    },
    enterDigitsText: {
      fontSize: 28,
      fontWeight: "600",
      color: colors.gray.darkest,
    },
    enterDigitsMessage: {
      color: colors.gray.dark,
      fontSize: 16,
      fontWeight: "400",
    },
    cellText: {
      fontSize: 28,
      textAlign: "center",
      color: colors.gray.darkest,
    },
  });
