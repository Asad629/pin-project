import { useRouter } from "expo-router";
import React, { useCallback, useMemo, useRef } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { ColorPalette } from "shared/colors";
import { useThemeColors } from "src/hooks/useThemeColors";

import { Ionicons } from "@expo/vector-icons";
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetModalProvider,
  BottomSheetView,
} from "@gorhom/bottom-sheet";

import { Image } from "react-native";
import pinIcon from "../../../assets/pin-icon.jpeg";

function Login() {
  const router = useRouter();
  const bottomSheetModalRef = useRef<BottomSheetModal>(null);
  const colors = useThemeColors();
  const dynamicStyles = useMemo(() => createStyles(colors), [colors]);

  const handlePresentModalPress = useCallback(() => {
    bottomSheetModalRef.current?.present();
  }, []);

  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        opacity={0.5}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        pressBehavior="close"
      />
    ),
    [],
  );

  return (
    <BottomSheetModalProvider>
      <SafeAreaView style={dynamicStyles.container}>
        <View style={styles.contentContainer}>
          <View style={styles.mainContent}>
            <Image style={styles.mainPinIcon} source={pinIcon} />
          </View>

          <View style={styles.bottomSection}>
            <TouchableOpacity
              style={styles.loginButton}
              onPress={handlePresentModalPress}
            >
              <Text style={styles.loginButtonText}>Sign In</Text>
            </TouchableOpacity>

            <Text style={dynamicStyles.termsText}>
              By signing in, you agree to our Terms of Service and Privacy
              Policy.
            </Text>
          </View>
        </View>

        <BottomSheetModal
          ref={bottomSheetModalRef}
          backdropComponent={renderBackdrop}
          enablePanDownToClose
          backgroundStyle={{ backgroundColor: colors.gray.background }}
          handleIndicatorStyle={dynamicStyles.handleIndicator}
          enableDynamicSizing={true}
          keyboardBehavior="interactive"
          keyboardBlurBehavior="restore"
        >
          <BottomSheetView style={styles.modalContainer}>
            <TouchableOpacity
              style={styles.modalBtnWhite}
              onPress={() => router.push("/(auth)/email-password")}
            >
              <Ionicons name="mail-outline" size={24} color="black" />
              <Text style={styles.btnTextBlack}>Sign in with Email</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalBtnWhite}
              onPress={() => router.push("/(auth)/register")}
            >
              <Ionicons name="person-add-outline" size={24} color="black" />
              <Text style={styles.btnTextBlack}>New here? Set up account</Text>
            </TouchableOpacity>
          </BottomSheetView>
        </BottomSheetModal>
      </SafeAreaView>
    </BottomSheetModalProvider>
  );
}

export default Login;

const styles = StyleSheet.create({
  contentContainer: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: "space-between",
  },
  mainContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  mainPinIcon: {
    width: 260,
    height: 260,
    borderRadius: 24,
  },
  bottomSection: {
    paddingBottom: 40,
    gap: 24,
  },
  loginButton: {
    backgroundColor: "black",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  loginButtonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
  },
  modalContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 100,
    gap: 12,
  },
  modalBtnWhite: {
    backgroundColor: "white",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    borderRadius: 12,
    padding: 16,
  },
  btnIcon: {
    width: 20,
    height: 20,
    resizeMode: "contain",
  },
  btnTextBlack: {
    fontSize: 16,
    fontWeight: "400",
    color: "black",
  },
});

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.white,
    },
    termsText: {
      fontSize: 12,
      color: colors.gray.medium,
      textAlign: "center",
      lineHeight: 18,
      paddingHorizontal: 24,
    },
    handleIndicator: {
      backgroundColor: colors.gray.medium,
      width: 40,
      height: 4,
    },
  });
