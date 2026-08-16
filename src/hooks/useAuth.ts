import { useEffect, useState } from "react";
import { appData, type Profile, type Session, type User, type AppRole } from "@/lib/app-data";

export type { AppRole, Profile, Session, User };

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [role, setRole] = useState<AppRole | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function hydrate(nextSession: Session | null) {
      if (!active) return;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (!nextSession?.user) {
        setProfile(null);
        setRole(null);
        setLoading(false);
        return;
      }

      const uid = nextSession.user.id;
      const [profileRes, roleRes] = await Promise.all([
        appData.from("profiles").select("*").eq("id", uid).maybeSingle(),
        appData.from("user_roles").select("role").eq("user_id", uid).limit(1).maybeSingle(),
      ]);

      if (!active) return;
      setProfile((profileRes.data as Profile) ?? null);
      setRole((roleRes.data?.role as AppRole) ?? nextSession.user.user_metadata.role ?? "tenant");
      setLoading(false);
    }

    const { data: sub } = appData.auth.onAuthStateChange((_event, nextSession) => {
      void hydrate(nextSession);
    });

    void appData.auth.getSession().then(({ data }) => hydrate(data.session));

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  return { session, user, profile, role, loading };
}
