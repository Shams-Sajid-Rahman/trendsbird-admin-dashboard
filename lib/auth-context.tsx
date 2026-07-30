"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { apiGet, apiPost } from "./api-client";
import { onSessionExpired, setAccessToken } from "./token-store";

export interface SessionRole {
  id: string;
  name: string;
  isGrantAll: boolean;
}

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  role: SessionRole;
  permissions: string[];
}

interface LoginResponse {
  accessToken: string;
  user: { id: string; email: string; name: string };
}

interface AuthContextValue {
  user: SessionUser | null;
  permissions: string[];
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string, onProgress?: (percent: number) => void) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const hasHandledExpiryRef = useRef(false);

  const clearSession = useCallback(() => {
    setUser(null);
  }, []);

  useEffect(() => {
    let cancelled = false;

    apiGet<SessionUser>("/auth/session")
      .then((result) => {
        if (!cancelled) {
          setUser(result.data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          clearSession();
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [clearSession]);

  useEffect(() => {
    return onSessionExpired(() => {
      if (hasHandledExpiryRef.current) {
        return;
      }
      hasHandledExpiryRef.current = true;
      clearSession();
      router.push("/login");
      setTimeout(() => {
        hasHandledExpiryRef.current = false;
      }, 1000);
    });
  }, [clearSession, router]);

  const login = useCallback(
    async (email: string, password: string, onProgress?: (percent: number) => void) => {
      const loginResult = await apiPost<LoginResponse>("/auth/login", { email, password });
      onProgress?.(50);
      setAccessToken(loginResult.data.accessToken);
      const sessionResult = await apiGet<SessionUser>("/auth/session");
      onProgress?.(100);
      setUser(sessionResult.data);
      router.push("/");
    },
    [router]
  );

  const logout = useCallback(async () => {
    try {
      await apiPost("/auth/logout");
    } catch {
    } finally {
      setAccessToken(null);
      clearSession();
      router.push("/login");
    }
  }, [clearSession, router]);

  const value: AuthContextValue = {
    user,
    permissions: user?.permissions ?? [],
    isLoading,
    isAuthenticated: user !== null,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
