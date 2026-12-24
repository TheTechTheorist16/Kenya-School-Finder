import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export type Profile = {
  id: string;
  email: string | null;
  is_premium: boolean;
  premium_expires_at: string | null;
  created_at: string;
};

type AuthContextValue = {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Ensures a profile row exists for the signed-in user. Premium always starts
 * as Free — payments and premium features are intentionally not implemented.
 */
async function ensureProfile(user: User): Promise<Profile | null> {
  const { data } = await supabase
    .from("profiles")
    .select("id, email, is_premium, premium_expires_at, created_at")
    .eq("id", user.id)
    .maybeSingle();

  if (data) return data as Profile;

  const { data: created } = await supabase
    .from("profiles")
    .insert({ id: user.id, email: user.email ?? null })
    .select("id, email, is_premium, premium_expires_at, created_at")
    .maybeSingle();

  return (created as Profile) ?? null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      setLoading(false);
      if (!nextSession?.user) {
        setProfile(null);
        return;
      }
      // Defer the database call out of the auth callback.
      setTimeout(() => {
        void ensureProfile(nextSession.user).then((p) => {
          if (active) setProfile(p);
        });
      }, 0);
    });

    void supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setLoading(false);
      if (data.session?.user) {
        void ensureProfile(data.session.user).then((p) => {
          if (active) setProfile(p);
        });
      }
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!session?.user) return;
    setProfile(await ensureProfile(session.user));
  }, [session]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setProfile(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      session,
      profile,
      loading,
      signOut,
      refreshProfile,
    }),
    [session, profile, loading, signOut, refreshProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
