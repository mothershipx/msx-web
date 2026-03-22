/* eslint-disable react-refresh/only-export-components */

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";

import { authConfigReady, authConfigurationError, supabase } from "@/lib/auth/supabase";

type AuthContextValue = {
  accessToken: string | null;
  configError: string | null;
  loading: boolean;
  session: Session | null;
  signInWithPassword: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
  exchangeCodeForSession: (code: string) => Promise<string | null>;
  user: User | null;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadSession() {
      if (!authConfigReady) {
        if (active) {
          setLoading(false);
        }
        return;
      }

      const { data } = await supabase.auth.getSession();
      if (active) {
        setSession(data.session);
        setLoading(false);
      }
    }

    void loadSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) {
        return;
      }

      setSession(nextSession);
      setLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  async function signInWithPassword(email: string, password: string) {
    if (!authConfigReady) {
      return authConfigurationError();
    }

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    return error?.message || null;
  }

  async function exchangeCodeForSession(code: string) {
    if (!authConfigReady) {
      return authConfigurationError();
    }

    const { error } = await supabase.auth.exchangeCodeForSession(code);
    return error?.message || null;
  }

  async function signOut() {
    if (!authConfigReady) {
      return;
    }

    await supabase.auth.signOut();
  }

  return (
    <AuthContext.Provider
      value={{
        accessToken: session?.access_token || null,
        configError: authConfigurationError(),
        loading,
        session,
        signInWithPassword,
        signOut,
        exchangeCodeForSession,
        user: session?.user || null,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
