import { useCallback, useEffect, useState } from "react";
import {
  apiFetch,
  clearAuthTokens,
  getRefreshToken,
  setAuthTokens,
} from "../lib/api";
import { AuthContext } from "./useAuth";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await apiFetch("/api/v1/auth/current-user");
      setUser(res?.data || null);
      return res?.data || null;
    } catch {
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiFetch("/api/v1/auth/current-user");
        if (active) setUser(res?.data || null);
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const login = async (credentials) => {
    const res = await apiFetch("/api/v1/auth/login", {
      method: "POST",
      body: credentials,
    });
    setAuthTokens(res?.data?.accessToken || "", res?.data?.refreshToken || "");
    setUser(res?.data?.user || null);
    return res;
  };

  const register = async (form) => {
    return apiFetch("/api/v1/auth/register", {
      method: "POST",
      body: form,
    });
  };

  const logout = async () => {
    try {
      const refreshToken = getRefreshToken();
      await apiFetch("/api/v1/auth/logout", {
        method: "POST",
        body: refreshToken ? { refreshToken } : undefined,
      });
    } catch {
      // Clear client auth state even if session already expired
    } finally {
      clearAuthTokens();
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, setUser, loading, login, register, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}
