"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { supabase } from "@/lib/supabase";
import { getProfile } from "@/lib/auth";
import type { User, Session } from "@supabase/supabase-js";

interface Profile {
  id: string;
  email: string;
  plan: string;
  tokens: number;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  isOffline: boolean;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  profile: null,
  isOffline: false,
  loading: true,
  signIn: async () => {},
  signUp: async () => {},
  signOut: async () => {},
  refreshProfile: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isOffline, setIsOffline] = useState(false);
  const [loading, setLoading] = useState(true);

  // T10: Offline detection
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    setIsOffline(!navigator.onLine);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!user) return;
    try {
      const p = await getProfile(user.id);
      if (p) setProfile(p as Profile);
    } catch {
      // T10: Graceful degradation — keep cached profile
      if (!navigator.onLine) setIsOffline(true);
    }
  }, [user]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: sess } }) => {
      setSession(sess);
      setUser(sess?.user ?? null);
      if (sess?.user) {
        getProfile(sess.user.id)
          .then((p) => {
            if (p) setProfile(p as Profile);
          })
          .catch(() => {
            if (!navigator.onLine) setIsOffline(true);
          });
      }
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, sess) => {
      setSession(sess);
      setUser(sess?.user ?? null);
      if (sess?.user) {
        getProfile(sess.user.id)
          .then((p) => {
            if (p) setProfile(p as Profile);
          })
          .catch(() => {});
      } else {
        setProfile(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signInCtx = useCallback(async (email: string, password: string) => {
    const { signIn } = await import("@/lib/auth");
    await signIn(email, password);
  }, []);

  const signUpCtx = useCallback(async (email: string, password: string) => {
    const { signUp } = await import("@/lib/auth");
    await signUp(email, password);
  }, []);

  const signOutCtx = useCallback(async () => {
    const { signOut } = await import("@/lib/auth");
    await signOut();
    setProfile(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        isOffline,
        loading,
        signIn: signInCtx,
        signUp: signUpCtx,
        signOut: signOutCtx,
        refreshProfile,
      }}
    >
      {children}
      {isOffline && (
        <div className="fixed bottom-0 left-0 right-0 bg-ember/20 border-t border-ember/30 px-4 py-2 text-center text-xs text-ember z-50">
          Offline — progress won&apos;t sync
        </div>
      )}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
