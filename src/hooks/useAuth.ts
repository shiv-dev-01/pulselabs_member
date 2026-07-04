import { useState, useCallback, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { expireToken, loginUser } from "../services/auth";
import { storage } from "../utils/storage";
import type { LoginResponse } from "../types/auth";

interface LoginCredentials {
  email: string;
  password: string;
}

export function useAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const token = storage.getAuthToken();
    const userData = storage.getUserData();
    // User is authenticated if they have either a token OR user data
    // (phone login may not return a token but still has user data)
    if (token || (userData && userData.userId && userData.email)) {
      setIsAuthenticated(true);
      if (location.pathname === "/login") {
        navigate("/dashboard");
      }
    } else if (
      location.pathname !== "/login" &&
      location.pathname !== "/change-password"
    ) {
      navigate("/login");
    }
  }, [navigate, location.pathname]);

  const handleLoginSuccess = (response: LoginResponse) => {
    if (response.token) {
      const userId = response.user_id;
      const email = response.email;
      const firstName = response.first_name;
      const lastName = response.last_name;
      const phoneNumber = response.phone_number;

      // Keep types consistent: backend fields are optional in the shared type.
      if (
        typeof userId !== "number" ||
        typeof email !== "string" ||
        typeof firstName !== "string" ||
        typeof lastName !== "string" ||
        typeof phoneNumber !== "string"
      ) {
        throw new Error("Missing required login fields");
      }

      storage.setAuthToken(response.token);
      storage.setUserData({
        userId,
        email,
        firstName,
        lastName,
        phoneNumber,
        patientId: response.patientId,
        // patientId: "8437cf87-72a2-4555-b141-434c46f0bb5d",
        gender: response.gender,
        existing: response.existing,
      });
      if (response.patientId) {
        storage.setPatientId(response.patientId);
      }
      setIsAuthenticated(true);
    }
  };

  const login = useCallback(
    async (credentials: LoginCredentials) => {
      try {
        const response = await loginUser(
          credentials.email,
          credentials.password,
        );

        if (response.status === 0) {
          throw new Error(response.message);
        }

        if (response.status === 3 && response.error_code === "4010") {
          // Temporary password case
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
          navigate("/dashboard");
          return;
        }

        throw new Error(response.message);
      } catch (error) {
        console.error("Login failed:", error);
        throw error;
      }
    },
    [navigate],
  );

  const logout = useCallback(async () => {
    const userEmail = storage.getUserData()?.email;

    // Ensure we call expire-token *before* clearing auth tokens.
    if (userEmail) {
      try {
        await expireToken(userEmail);
      } catch {
        // Logout should still proceed even if expire-token fails.
      }
    }

    storage.clearAuth();
    setIsAuthenticated(false);
    navigate("/login");
    localStorage.clear();

    // if (typeof Intercom !== 'undefined') {
    //   Intercom('shutdown');
    // }
    window.location.reload();
  }, [navigate]);

  return {
    isAuthenticated,
    login,
    logout,
  };
}
