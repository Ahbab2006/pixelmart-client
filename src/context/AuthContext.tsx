"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { apiFetch, ApiError } from "@/lib/api";
import { authClient, clearCachedJwt, getAuthJwtToken } from "@/lib/auth-client";
import type { UserProfile } from "@/types";

interface AuthContextValue {
  user: UserProfile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  blockedMessage: string | null;
  refreshUser: () => Promise<UserProfile | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: sessionData, isPending: sessionPending, refetch } = authClient.useSession();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState<boolean>(true);
  const [blockedMessage, setBlockedMessage] = useState<string | null>(null);

  const loadProfile = useCallback(async (): Promise<UserProfile | null> => {
    try {
      const res = await apiFetch<{ success: boolean; data: UserProfile }>("/api/users/me", {
        requireAuth: true,
      });
      setProfile(res.data);
      setBlockedMessage(null);
      return res.data;
    } catch (error) {
      if (error instanceof ApiError && error.status === 403) {
        setBlockedMessage(error.message);
      }
      setProfile(null);
      return null;
    } finally {
      setProfileLoading(false);
    }
  }, []);

  const sessionUserId = sessionData?.user?.id ?? null;

  useEffect(() => {
    if (sessionPending) {
      return;
    }

    if (!sessionUserId) {
      clearCachedJwt();
      void Promise.resolve().then(() => {
        setProfile(null);
        setProfileLoading(false);
      });
      return;
    }

    void Promise.resolve()
      .then(() => {
        setProfileLoading(true);
        return getAuthJwtToken(true);
      })
      .then(() => loadProfile());
  }, [sessionPending, sessionUserId, loadProfile]);

  const refreshUser = useCallback(async (): Promise<UserProfile | null> => {
    await refetch();
    await getAuthJwtToken(true);
    return loadProfile();
  }, [refetch, loadProfile]);

  const logout = useCallback(async () => {
    await authClient.signOut();
    clearCachedJwt();
    setProfile(null);
    setBlockedMessage(null);
  }, []);

  const isLoading = sessionPending || profileLoading;
  const isAuthenticated = Boolean(profile && profile.accountStatus !== "blocked");

  return (
    <AuthContext.Provider
      value={{
        user: profile,
        isLoading,
        isAuthenticated,
        blockedMessage,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return ctx;
}
