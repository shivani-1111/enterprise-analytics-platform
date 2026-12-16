"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  authService,
  type AuthSession,
  type Credentials,
  type DemoCredential,
  type ProfileUpdate,
  type SignUpInput,
  type UserProfile,
} from "@/services/auth";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

interface AuthState {
  status: AuthStatus;
  session: AuthSession | null;
  /** True when the user explicitly signed out (vs. never signed in / expired). */
  signedOut: boolean;
}

interface AuthContextValue {
  status: AuthStatus;
  user: UserProfile | null;
  session: AuthSession | null;
  signedOut: boolean;
  isDemo: boolean;
  providerLabel: string;
  demoCredentials: readonly DemoCredential[];
  signIn: (credentials: Credentials) => Promise<void>;
  signUp: (input: SignUpInput) => Promise<UserProfile>;
  signOut: () => Promise<void>;
  updateProfile: (update: ProfileUpdate) => Promise<UserProfile>;
  requestPasswordReset: (email: string) => Promise<{ supported: boolean }>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const fromSession = (session: AuthSession | null, signedOut = false): AuthState => ({
  status: session ? "authenticated" : "unauthenticated",
  session,
  signedOut,
});

/**
 * The single owner of auth + profile state. Header, greeting, profile menu and profile
 * page all read `user` from here, so an edit is reflected everywhere in the same render.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: "loading", session: null, signedOut: false });

  useEffect(() => {
    let active = true;
    const sync = () => {
      void authService.getSession().then((session) => {
        if (active) setState((prev) => fromSession(session, !session && prev.status === "authenticated"));
      });
    };
    sync();
    // Re-validate when another tab signs in/out and when the page is restored from the
    // back/forward cache, so "Back" after logout can't reveal a protected screen.
    const unsubscribe = authService.onExternalChange(sync);
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) sync();
    };
    window.addEventListener("pageshow", onPageShow);
    return () => {
      active = false;
      unsubscribe();
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  const signIn = useCallback(async (credentials: Credentials) => {
    const session = await authService.signIn(credentials);
    setState(fromSession(session));
  }, []);

  const signUp = useCallback(async (input: SignUpInput) => {
    const session = await authService.signUp(input);
    setState(fromSession(session));
    return session.user;
  }, []);

  const signOut = useCallback(async () => {
    await authService.signOut();
    setState(fromSession(null, true));
  }, []);

  const updateProfile = useCallback(async (update: ProfileUpdate) => {
    const user = await authService.updateProfile(update);
    setState((prev) => (prev.session ? { ...prev, session: { ...prev.session, user } } : prev));
    return user;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status: state.status,
      user: state.session?.user ?? null,
      session: state.session,
      signedOut: state.signedOut,
      isDemo: authService.isDemo,
      providerLabel: authService.label,
      demoCredentials: authService.demoCredentials ?? [],
      signIn,
      signUp,
      signOut,
      updateProfile,
      requestPasswordReset: (email: string) => authService.requestPasswordReset(email),
    }),
    [state, signIn, signUp, signOut, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}

/** For components that only render inside the protected shell. */
export function useCurrentUser(): UserProfile {
  const { user } = useAuth();
  if (!user) throw new Error("useCurrentUser called outside an authenticated route");
  return user;
}
