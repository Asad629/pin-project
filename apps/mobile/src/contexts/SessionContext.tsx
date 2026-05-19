import type { Tenant, User } from "@pin/contracts/entities";
import * as Sentry from "@sentry/react-native";
import { useQueryClient } from "@tanstack/react-query";
import * as SecureStore from "expo-secure-store";
import * as SplashScreen from "expo-splash-screen";
import { jwtDecode } from "jwt-decode";
import React, { createContext, useContext, useEffect, useState } from "react";
import type { AppStateStatus } from "react-native";
import { AppState } from "react-native";
import { clearCachedMapData } from "../hooks/map/mapDataCache";
import { mixpanel } from "../mixpanel";
import { setOnSessionExpired } from "../services/api/client";
import { getCurrentSession, logoutUser } from "../services/auth";
import { deletePushToken, getUser } from "../services/user";
import { getFullName } from "../shared/utils/name";
import { useUserProfileStore } from "../stores";
import { resetAllUserStores } from "../stores/boundStore";
import { useTenantStore } from "../stores/tenantStore";

SplashScreen.preventAutoHideAsync();

export interface JWTTokenPayload {
  id: string;
  tenantId: string;
  type: "access" | "refresh";
  iat?: number;
  exp?: number;
}

type AuthContextType = {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isReady: boolean;
  signIn: (
    accessToken: string,
    refreshToken: string,
    userData: User,
    tenant: Tenant,
  ) => Promise<void>;
  switchFacilitySession: (
    accessToken: string,
    refreshToken: string,
    userData: User,
    tenant: Tenant,
  ) => Promise<void>;
  signOut: (expoPushToken?: string) => Promise<void>;
  checkAuthStatus: () => Promise<boolean>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error("useAuth must be wrapped in an <AuthProvider />");
  }
  return value;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);
  const queryClient = useQueryClient();

  const isAuthenticated = !!token;

  const applyAuthenticatedSession = async (
    accessToken: string,
    refreshToken: string,
    userData: User,
    tenant: Tenant,
  ) => {
    await SecureStore.setItemAsync("accessToken", accessToken);
    await SecureStore.setItemAsync("refreshToken", refreshToken);
    setToken(accessToken);

    useTenantStore.getState().actions.setTenant(tenant);

    useUserProfileStore.getState().actions.setUserProfile(userData);
    setUser(userData);

    Sentry.setUser({ id: userData.id, email: userData.email });

    mixpanel.identify(userData.id);
    mixpanel.getPeople().set({
      $name: getFullName(userData),
      $email: userData.email,
      role: userData.role.name,
      scope: userData.role.scope,
      departmentId: userData.departments[0]?.id,
      departmentName: userData.departments[0]?.name,
    });
  };

  const signIn = async (
    accessToken: string,
    refreshToken: string,
    userData: User,
    tenant: Tenant,
  ): Promise<void> => {
    try {
      await applyAuthenticatedSession(
        accessToken,
        refreshToken,
        userData,
        tenant,
      );
      mixpanel.track("sign in");
      await queryClient.invalidateQueries();
    } catch (error) {
      console.error("AuthProvider.signIn error:", error);
      throw error;
    }
  };

  const switchFacilitySession = async (
    accessToken: string,
    refreshToken: string,
    userData: User,
    tenant: Tenant,
  ): Promise<void> => {
    try {
      queryClient.clear();
      clearCachedMapData();
      resetAllUserStores();
      await applyAuthenticatedSession(
        accessToken,
        refreshToken,
        userData,
        tenant,
      );
      mixpanel.track("facility switched", {
        tenantId: tenant.id,
        tenantName: tenant.name,
      });
    } catch (error) {
      console.error("AuthProvider.switchFacilitySession error:", error);
      throw error;
    }
  };

  const signOut = async (expoPushToken?: string): Promise<void> => {
    try {
      // Delete push token from server to stop receiving notifications
      if (expoPushToken) {
        try {
          await deletePushToken(expoPushToken);
        } catch (error) {
          console.warn("Failed to delete push token on logout:", error);
        }
      }

      // Revoke refresh token on server
      const refreshToken = await SecureStore.getItemAsync("refreshToken");
      const accessToken = await SecureStore.getItemAsync("accessToken");
      if (refreshToken) {
        try {
          await logoutUser(refreshToken, accessToken ?? undefined);
        } catch (error) {
          console.warn("Failed to revoke refresh token:", error);
        }
      }

      await SecureStore.deleteItemAsync("accessToken");
      await SecureStore.deleteItemAsync("refreshToken");
      useUserProfileStore.getState().actions.clearUserProfile();
      useTenantStore.getState().actions.clearTenant();
      resetAllUserStores();

      setToken(null);
      setUser(null);

      Sentry.setUser(null);

      mixpanel.track("log out");
      mixpanel.reset();

      clearCachedMapData();
      queryClient.clear();
    } catch (error) {
      console.error("AuthProvider.signOut error:", error);
      throw error;
    }
  };

  const checkAuthStatus = async (): Promise<boolean> => {
    try {
      const accessToken = await SecureStore.getItemAsync("accessToken");
      if (accessToken) {
        const tokenData = jwtDecode<JWTTokenPayload>(accessToken);
        const session = await getCurrentSession();
        const fullProfile = session?.user ?? (await getUser(tokenData.id));

        if (fullProfile) {
          useUserProfileStore.getState().actions.setUserProfile(fullProfile);
          setUser(fullProfile);

          Sentry.setUser({ id: fullProfile.id, email: fullProfile.email });
          mixpanel.identify(fullProfile.id);
          mixpanel.getPeople().set({
            $name: getFullName(fullProfile),
            $email: fullProfile.email,
            role: fullProfile.role.name,
            scope: fullProfile.role.scope,
            departmentId: fullProfile.departments[0]?.id,
            departmentName: fullProfile.departments[0]?.name,
          });

          if (session?.tenant) {
            useTenantStore.getState().actions.setTenant(session.tenant);
          }
        }

        setToken(accessToken);
        return true;
      }
      return false;
    } catch (error) {
      console.error("AuthProvider.checkAuthStatus error:", error);
      setToken(null);
      setUser(null);
      return false;
    }
  };

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        await checkAuthStatus();
      } catch (error) {
        console.log(error, "error in initializeAuth");
      } finally {
        setIsReady(true);
      }
    };

    initializeAuth();
  }, []);

  useEffect(() => {
    setOnSessionExpired(() => signOut());
    return () => setOnSessionExpired(null);
  }, []);

  useEffect(() => {
    if (isReady) {
      SplashScreen.hideAsync();
    }
  }, [isReady]);

  useEffect(() => {
    const appStateRef = { current: AppState.currentState };
    const refreshingRef = { current: false };

    const handleAppStateChange = async (nextState: AppStateStatus) => {
      if (
        appStateRef.current.match(/inactive|background/) &&
        nextState === "active" &&
        token &&
        !refreshingRef.current
      ) {
        refreshingRef.current = true;
        try {
          const accessToken = await SecureStore.getItemAsync("accessToken");
          if (accessToken) {
            const tokenData = jwtDecode<JWTTokenPayload>(accessToken);
            const freshProfile = await getUser(tokenData.id);
            if (freshProfile) {
              useUserProfileStore
                .getState()
                .actions.setUserProfile(freshProfile);
              setUser(freshProfile);
            }
          }
        } catch (error) {
          console.error("Foreground profile refresh failed:", error);
        } finally {
          refreshingRef.current = false;
        }
      }
      appStateRef.current = nextState;
    };

    const subscription = AppState.addEventListener(
      "change",
      handleAppStateChange,
    );
    return () => subscription.remove();
  }, [token]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        isReady,
        signIn,
        switchFacilitySession,
        signOut,
        checkAuthStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
