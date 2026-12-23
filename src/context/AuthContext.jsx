"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { apiGet, apiPatch } from "@/lib/api-client";
import {
  clearAuthToken,
  getAuthToken,
  signInWithEmail,
  signInWithGoogle,
  signOutUser,
  signUpWithEmail,
} from "@/lib/auth-client";

const AuthContext = createContext(null);

export function getDashboardPath(role) {
  if (role === "admin") {
    return "/dashboard/admin";
  }
  if (role === "manager") {
    return "/dashboard/manager";
  }
  return "/dashboard/customer";
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authStatus, setAuthStatus] = useState("checking");
  const [authError, setAuthError] = useState("");

  const refreshUser = useCallback(async () => {
    setAuthError("");
    try {
      const token = await getAuthToken(true, { throwOnServerError: true });
      if (!token) {
        setUser(null);
        setAuthStatus("unauthenticated");
        return null;
      }

      const res = await apiGet("/api/users/me", { auth: true });
      const currentUser = res?.data || null;
      if (!currentUser) {
        clearAuthToken();
        setUser(null);
        setAuthStatus("unauthenticated");
        return null;
      }

      setUser(currentUser);
      setAuthStatus("authenticated");
      return currentUser;
    } catch (err) {
      if (err?.status === 401 || err?.status === 403) {
        clearAuthToken();
        setUser(null);
        setAuthStatus("unauthenticated");
        return null;
      }

      setAuthError(
        err?.message ||
          "Could not verify your session right now. Please retry."
      );
      setAuthStatus((prev) => (prev === "authenticated" ? prev : "error"));
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;

    (async () => {
      await refreshUser();
      if (!active) return;
    })();

    return () => {
      active = false;
    };
  }, [refreshUser]);

  const login = useCallback(async ({ email, password }) => {
    await signInWithEmail({ email, password });

    const token = await getAuthToken(true, { throwOnServerError: true });
    if (!token) {
      setUser(null);
      setAuthStatus("unauthenticated");
      throw new Error("Unable to initialize authentication session");
    }

    try {
      const res = await apiGet("/api/users/me", { auth: true });
      const currentUser = res?.data || null;
      if (!currentUser) {
        throw new Error("Unable to load user profile");
      }
      setUser(currentUser);
      setAuthStatus("authenticated");
      setAuthError("");
      return currentUser;
    } catch (err) {
      await signOutUser().catch(() => {});
      setUser(null);
      setAuthStatus("unauthenticated");
      throw err;
    }
  }, []);

  const register = useCallback(
    async ({ name, email, password, phone = "", image = "" }) => {
      await signUpWithEmail({ name, email, password, phone, image });

      const currentUser = await refreshUser();
      if (!currentUser) {
        return {
          user: null,
          sessionEstablished: false,
        };
      }

      // Ensure optional profile fields are saved if Better Auth omitted any custom input
      const trimmedPhone = typeof phone === "string" ? phone.trim() : "";
      const trimmedImage = typeof image === "string" ? image.trim() : "";
      const patchPayload = {};
      if (trimmedPhone && currentUser.phone !== trimmedPhone) {
        patchPayload.phone = trimmedPhone;
      }
      if (trimmedImage && currentUser.image !== trimmedImage) {
        patchPayload.image = trimmedImage;
      }

      if (Object.keys(patchPayload).length > 0) {
        try {
          const updated = await apiPatch("/api/users/me", patchPayload, {
            auth: true,
          });
          if (updated?.data) {
            setUser(updated.data);
            return {
              user: updated.data,
              sessionEstablished: true,
            };
          }
        } catch {
          // Keep newly registered user active even if optional profile enrichment fails
        }
      }

      return {
        user: currentUser,
        sessionEstablished: true,
      };
    },
    [refreshUser]
  );

  const loginWithGoogle = useCallback(async (callbackPath = "/") => {
    return signInWithGoogle(callbackPath);
  }, []);

  const logout = useCallback(async () => {
    await signOutUser();
    setUser(null);
    setAuthStatus("unauthenticated");
    setAuthError("");
  }, []);

  const loading = authStatus === "checking";

  const value = useMemo(
    () => ({
      user,
      loading,
      authStatus,
      authError,
      isAuthenticated: Boolean(user),
      login,
      register,
      loginWithGoogle,
      logout,
      refreshUser,
    }),
    [
      user,
      loading,
      authStatus,
      authError,
      login,
      register,
      loginWithGoogle,
      logout,
      refreshUser,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
