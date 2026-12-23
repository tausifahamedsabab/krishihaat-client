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

import { authClient } from "@/lib/auth-client";
import { toSessionUser, type SessionUser } from "@/lib/auth-types";

interface AuthContextValue {
  user: SessionUser | null;
  isPending: boolean;
  token: string | null;
  getAccessToken: () => Promise<string | null>;
  refreshToken: () => Promise<string | null>;
  /** Re-reads the Better Auth session (e.g. after a profile update). */
  refetchSession: () => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const TOKEN_REFRESH_INTERVAL_MS = 12 * 60 * 1000;

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data: session, isPending, refetch: refetchSession } = authClient.useSession();
  const [token, setToken] = useState<string | null>(null);
  const tokenRef = useRef<string | null>(null);

  const user = session?.user ? toSessionUser(session.user) : null;
  const userId = user?.id ?? null;

  const refreshToken = useCallback(async (): Promise<string | null> => {
    const { data, error } = await authClient.token();
    if (error || !data?.token) {
      tokenRef.current = null;
      setToken(null);
      return null;
    }
    tokenRef.current = data.token;
    setToken(data.token);
    return data.token;
  }, []);

  const getAccessToken = useCallback(async (): Promise<string | null> => {
    if (tokenRef.current) {
      return tokenRef.current;
    }
    return refreshToken();
  }, [refreshToken]);

  useEffect(() => {
    if (!userId) {
      tokenRef.current = null;
      setToken(null);
      return;
    }

    let cancelled = false;

    void (async () => {
      const freshToken = await refreshToken();
      if (cancelled || !freshToken) {
        return;
      }
    })();

    const interval = setInterval(() => {
      void refreshToken();
    }, TOKEN_REFRESH_INTERVAL_MS);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [userId, refreshToken]);

  const signOut = useCallback(async () => {
    await authClient.signOut();
    tokenRef.current = null;
    setToken(null);
    router.push("/");
    router.refresh();
  }, [router]);

  return (
    <AuthContext.Provider value={{ user, isPending, token, getAccessToken, refreshToken, refetchSession: () => void refetchSession(), signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
