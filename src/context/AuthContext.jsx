"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { apiGet } from "@/lib/api-client";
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
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const token = await getAuthToken(true);
      if (!token) {
        setUser(null);
        return null;
      }

      const res = await apiGet("/api/users/me", { auth: true });
      const currentUser = res?.data || null;
      setUser(currentUser);
      return currentUser;
    } catch {
      clearAuthToken();
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;

    (async () => {
      await refreshUser();
      if (active) {
        setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [refreshUser]);

  const login = useCallback(async ({ email, password }) => {
    await signInWithEmail({ email, password });

    const token = await getAuthToken(true);
    if (!token) {
      setUser(null);
      throw new Error("Unable to initialize authentication token");
    }

    try {
      const res = await apiGet("/api/users/me", { auth: true });
      const currentUser = res?.data || null;
      setUser(currentUser);
      return currentUser;
    } catch (err) {
      await signOutUser();
      setUser(null);
      throw err;
    }
  }, []);

  const register = useCallback(
    async ({ name, email, password }) => {
      await signUpWithEmail({ name, email, password });
      return refreshUser();
    },
    [refreshUser]
  );

  const loginWithGoogle = useCallback(async (callbackPath = "/") => {
    return signInWithGoogle(callbackPath);
  }, []);

  const logout = useCallback(async () => {
    await signOutUser();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      login,
      register,
      loginWithGoogle,
      logout,
      refreshUser,
    }),
    [user, loading, login, register, loginWithGoogle, logout, refreshUser]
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
