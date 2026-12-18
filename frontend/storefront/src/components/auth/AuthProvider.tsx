"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { CustomerProfileDto } from "@/lib/api/types";
import {
  bootstrapSession,
  getAuthSnapshot,
  subscribeAuth,
} from "@/lib/auth/session";

interface AuthContextValue {
  profile: CustomerProfileDto | null;
  bootstrapped: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextValue>({
  profile: null,
  bootstrapped: false,
  isAuthenticated: false,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(
    subscribeAuth,
    getAuthSnapshot,
    getAuthSnapshot,
  );

  useEffect(() => {
    void bootstrapSession();
  }, []);

  const value = useMemo(
    () => ({
      profile: snapshot.profile,
      bootstrapped: snapshot.bootstrapped,
      isAuthenticated: snapshot.isAuthenticated,
    }),
    [snapshot],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
