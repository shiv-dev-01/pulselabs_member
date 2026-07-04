import React, { createContext, useContext, useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  loginUser,
  getUserPassword,
  verifyPhoneOTP,
  expireToken,
} from "../services/auth";
import { shutdown as intercomShutdown } from "@intercom/messenger-js-sdk";
import { storage } from "../utils/storage";
import { panelApi } from "../services/api/config";
import type { LoginResponse } from "../types/auth";
// import { sendWebhook } from "../services/api/webhook";
import { resetUserIdentity } from "../utils/sentryHotjarIntegration";

interface AuthContextType {
  isAuthenticated: boolean;
  login: (credentials: { email: string; password: string }) => Promise<void>;
  loginWithMagicLink: (email: string) => Promise<void>;
  loginWithPhone: (phoneNumber: string, verificationCode: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Initialize authentication state on mount
  useEffect(() => {
    const token = storage.getAuthToken();
    const userData = storage.getUserData();
    // User is authenticated if they have either a token OR user data
    // (phone login may not return a token but still has user data)
    if (token || (userData && userData.userId && userData.email)) {
      setIsAuthenticated(true);
    }
  }, []);

  // Handle navigation based on authentication state and current path
  useEffect(() => {
    console.log(
      "AuthProvider navigation effect - isAuthenticated:",
      isAuthenticated,
      "pathname:",
      location.pathname
    );

    if (isAuthenticated) {
      // User is authenticated
      if (location.pathname === "/login") {
        console.log(
          "User is authenticated, redirecting from login to dashboard"
        );
        navigate("/dashboard");
      }
    } else {
      // User is not authenticated – allow /refills without redirecting to login
      const publicPaths = ["/login", "/change-password", "/refills"];
      const isPublicPath = publicPaths.some(
        (p) => location.pathname === p || location.pathname.startsWith(p + "/")
      );
      if (!isPublicPath) {
        console.log("User is not authenticated, redirecting to login");
        navigate("/login");
      }
    }
  }, [isAuthenticated, location.pathname, navigate]);

  // Debug effect to track authentication state changes
  useEffect(() => {
    console.log("🔐 Authentication state changed to:", isAuthenticated);
  }, [isAuthenticated]);

  const handleLoginSuccess = (response: LoginResponse) => {
    console.log("handleLoginSuccess called with:", response);

    try {
      // Check if we have the minimum required data
      // Note: token is optional for phone login, but user_id, email, first_name, and last_name are required
      if (
        !response.user_id ||
        !response.email ||
        !response.first_name ||
        !response.last_name
      ) {
        console.error("Missing required fields in response:", {
          hasToken: !!response.token,
          hasUserId: !!response.user_id,
          hasEmail: !!response.email,
          hasFirstName: !!response.first_name,
          hasLastName: !!response.last_name,
        });
        throw new Error("Missing required authentication data");
      }

      console.log("Required fields present, proceeding with authentication...");

      // Store panel login token if provided by backend (used for subsequent panel API calls)
      if (response.login_token && response.login_token.trim() !== "") {
        storage.setLoginToken(response.login_token);
        panelApi.setHeader("Authorization", response.login_token);
      }

      // Store authentication data - only if token exists and is not empty
      if (response.token && response.token.trim() !== "") {
        storage.setAuthToken(response.token);
        console.log("Auth token stored successfully");
      } else {
        console.log("No token provided in response (phone login may not return token)");
      }

      // Prepare and store user data
      const userData = {
        userId: response.user_id,
        email: response.email,
        firstName: response.first_name,
        lastName: response.last_name,
        phoneNumber: response.phone_number || "",
        patientId: response.patientId || "",
        gender: response.gender || "",
        existing: response.existing || 0,
      };

      storage.setUserData(userData);
      console.log("User data stored successfully");

      // Store patient ID if available
      if (response.patientId) {
        storage.setPatientId(response.patientId);
        console.log("Patient ID stored successfully");
      }

      // Update authentication state with callback to ensure it's processed
      console.log("Setting isAuthenticated to true...");
      setIsAuthenticated(true);

      // Use setTimeout to ensure state update is processed
      setTimeout(() => {
        console.log(
          "Authentication state update processed, current state:",
          isAuthenticated
        );
        console.log("Authentication completed successfully!");
      }, 0);
    } catch (error) {
      console.error("Error in handleLoginSuccess:", error);
      // Clear any partial data
      storage.clearAuth();
      setIsAuthenticated(false);
      throw error;
    }
  };

  const login = async (credentials: { email: string; password: string }) => {
    try {
      const response = await loginUser(credentials.email, credentials.password);

      if (response.status === 0) {
        throw new Error(response.message);
      }

      if (response.status === 3 && response.error_code === "4010") {
        navigate("/change-password", {
          state: {
            email: credentials.email,
            tempPassword: response.password,
          },
        });
        return;
      }

      if (response.status === 1) {
        handleLoginSuccess(response);
        // Send webhook for login
        // sendWebhook("login");
        return;
      }

      throw new Error(response.message);
    } catch (error: any) {
      console.error("Login failed:", error);
      // Send webhook for login failure
      // sendWebhook("login_failed");
      throw error;
    }
  };

  const loginWithMagicLink = async (email: string) => {
    try {
      console.log("Starting magic link login for:", email);

      // First, get the user's password from the magic link API
      const passwordResponse = await getUserPassword(email);
      console.log("Password response:", passwordResponse);

      if (passwordResponse.status !== 1) {
        throw new Error(
          passwordResponse.message || "Failed to get user password"
        );
      }

      // Now login with the retrieved password and magic flag
      const response = await loginUser(email, passwordResponse.password, true);
      console.log("Login response:", response);

      if (response.status === 0) {
        throw new Error(response.message);
      }

      if (response.status === 3 && response.error_code === "4010") {
        // Temporary password case
        navigate("/change-password", {
          state: {
            email: email,
            tempPassword: response.password,
          },
        });
        return;
      }

      if (response.status === 1) {
        console.log("Login successful, calling handleLoginSuccess");
        handleLoginSuccess(response);
        console.log("handleLoginSuccess completed");
        // Send webhook for magic link requested (when user requests magic link)
        // sendWebhook("magic_link_requested", email);
        return;
      }

      throw new Error(response.message);
    } catch (error: any) {
      console.error("Magic link login failed:", error);
      throw error;
    }
  };

  const loginWithPhone = async (phoneNumber: string, verificationCode: string) => {
    try {
      console.log("Starting phone login for:", phoneNumber);

      const response = await verifyPhoneOTP(phoneNumber, verificationCode);
      console.log("Phone OTP verification response:", response);

      if (response.status === 0) {
        throw new Error(response.message);
      }

      if (response.status === 1) {
        console.log("Phone login successful, calling handleLoginSuccess");
        handleLoginSuccess(response);
        console.log("handleLoginSuccess completed");
        // Send webhook for phone login
        // sendWebhook("login");
        return;
      }

      throw new Error(response.message);
    } catch (error: any) {
      console.error("Phone login failed:", error);
      // Send webhook for login failure
      // sendWebhook("login_failed");
      throw error;
    }
  };

  const logout = async () => {
    // Reset user identity in both Sentry and Hotjar on logout
    // resetUserIdentity();

    const userEmail = storage.getUserData()?.email;
    if (userEmail) {
      try {
        await expireToken(userEmail);
      } catch {
        // Continue logout even if expire-token fails.
      }
    }

    storage.clearAuth();
    panelApi.removeHeader("Authorization");
    try {
      intercomShutdown();
    } catch {
      /* noop */
    }
    setIsAuthenticated(false);
    navigate("/login");
  };

  return (
    <AuthContext.Provider
      value={{ isAuthenticated, login, loginWithMagicLink, loginWithPhone, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
