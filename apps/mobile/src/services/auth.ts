import type {
  AuthResponse,
  CheckEmailResponse,
  FacilitiesResponse,
  RefreshTokenResponse,
} from "@pin/contracts/auth";
import type { Tenant, User } from "@pin/contracts/entities";
import { AxiosResponse } from "axios";
import * as SecureStore from "expo-secure-store";
import apiClient, { extractErrorMessage } from "./api/client";

export const checkEmail = async (
  email: string,
): Promise<CheckEmailResponse> => {
  try {
    const response = await apiClient.post("/api/v1/auth/check-email", {
      email,
      sendOTP: true,
    });
    return response.data;
  } catch (error: any) {
    return {
      error: extractErrorMessage(error, "Email not found"),
    };
  }
};

export const loginUser = async (
  email: string,
  password: string,
): Promise<AuthResponse> => {
  try {
    const response: AxiosResponse<AuthResponse> = await apiClient.post(
      "/api/v1/auth/login/email",
      {
        email,
        password,
      },
    );
    return response.data;
  } catch (error: any) {
    return {
      error: extractErrorMessage(error, "Failed to login"),
      code:
        error.response?.data?.errors?.[0]?.code || error.response?.data?.code,
    };
  }
};

export const selectTenant = async (
  selectionToken: string,
  tenantId: string,
): Promise<AuthResponse> => {
  try {
    const response: AxiosResponse<AuthResponse> = await apiClient.post(
      "/api/v1/auth/select-tenant",
      {
        selectionToken,
        tenantId,
      },
    );
    return response.data;
  } catch (error: any) {
    return {
      error: extractErrorMessage(error, "Failed to select organization"),
    };
  }
};

export const refreshTokens = async (
  refreshToken: string,
): Promise<RefreshTokenResponse> => {
  try {
    const response = await apiClient.post("/api/v1/auth/refresh", {
      refreshToken,
    });
    return response.data;
  } catch (error: any) {
    return {
      error: extractErrorMessage(error, "Failed to refresh token"),
    };
  }
};

export const listFacilities = async (): Promise<FacilitiesResponse> => {
  try {
    const response: AxiosResponse<FacilitiesResponse> = await apiClient.get(
      "/api/v1/auth/facilities",
    );
    return response.data;
  } catch (error) {
    console.error("Failed to fetch facilities:", error);
    return { data: [] };
  }
};

export const switchTenant = async (tenantId: string): Promise<AuthResponse> => {
  const storedRefreshToken = await SecureStore.getItemAsync("refreshToken");
  if (!storedRefreshToken) {
    return { error: "Session expired. Please sign in again." };
  }

  const postSwitchRequest = async (refreshToken: string) => {
    const response: AxiosResponse<AuthResponse> = await apiClient.post(
      "/api/v1/auth/switch-tenant",
      { tenantId, refreshToken },
    );
    return response.data;
  };

  try {
    return await postSwitchRequest(storedRefreshToken);
  } catch (error: any) {
    if (error.response?.status !== 401) {
      return {
        error: extractErrorMessage(error, "Failed to switch facility"),
      };
    }

    const refreshed = await refreshTokens(storedRefreshToken);
    if (!refreshed.data) {
      return {
        error: refreshed.error || "Session expired. Please sign in again.",
      };
    }

    await SecureStore.setItemAsync("accessToken", refreshed.data.accessToken);
    await SecureStore.setItemAsync("refreshToken", refreshed.data.refreshToken);

    try {
      return await postSwitchRequest(refreshed.data.refreshToken);
    } catch (retryError: any) {
      return {
        error: extractErrorMessage(retryError, "Failed to switch facility"),
      };
    }
  }
};

export const getCurrentSession = async (): Promise<{
  user: User;
  tenant: Tenant;
} | null> => {
  try {
    const response: AxiosResponse<{
      data: { user: User; tenant: Tenant };
    }> = await apiClient.get("/api/v1/auth/me");
    return response.data.data;
  } catch (error) {
    console.error("Failed to fetch current session:", error);
    return null;
  }
};

export const logoutUser = async (
  refreshToken: string,
  accessToken?: string,
): Promise<void> => {
  try {
    await apiClient.post("/api/v1/auth/logout", {
      refreshToken,
      ...(accessToken ? { accessToken } : {}),
    });
  } catch (error) {
    console.error("Failed to logout user:", error);
  }
};

export const initializeResetPassword = async (
  email: string,
): Promise<{ error?: string }> => {
  try {
    await apiClient.post("/api/v1/auth/reset-password/init", { email });
    return {};
  } catch (error: any) {
    return {
      error: extractErrorMessage(
        error,
        "Failed to send reset email. Please try again.",
      ),
    };
  }
};

export const confirmResetPassword = async (
  email: string,
  newPassword: string,
  resetToken: string,
): Promise<AuthResponse> => {
  try {
    const response: AxiosResponse<AuthResponse> = await apiClient.post(
      "/api/v1/auth/reset-password/confirm",
      {
        email,
        newPassword,
        resetToken,
      },
    );
    return response.data;
  } catch (error: any) {
    return {
      error: extractErrorMessage(error, "Failed to confirm reset password"),
    };
  }
};

export const verifyResetToken = async (
  email: string,
  resetToken: string,
): Promise<{ error?: string }> => {
  try {
    await apiClient.post("/api/v1/auth/reset-password/verify", {
      email,
      resetToken,
    });
    return {};
  } catch (error: any) {
    return { error: extractErrorMessage(error, "Failed to verify code") };
  }
};
