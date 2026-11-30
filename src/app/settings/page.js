"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import SportPreferencePicker from "@/components/SportPreferencePicker";
import { useUserPreferences } from "@/context/UserPreferencesContext";
import { getSupabaseClient } from "@/utils/supabaseClient";

export default function SettingsPage() {
  const router = useRouter();
  const { session, ready, sportIds, onboardingComplete, save } = useUserPreferences();
  const [signingOut, setSigningOut] = useState(false);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    if (!ready) return;
    if (!session) router.replace("/login");
    else if (!onboardingComplete) router.replace("/onboarding");
  }, [ready, session, onboardingComplete, router]);

  async function handleSignOut() {
    setSigningOut(true);
    setNotice(null);
    try {
      const { error } = await getSupabaseClient().auth.signOut({ scope: "local" });
      if (error) throw error;
      router.replace("/");
    } catch {
      setNotice({ type: "error", text: "We couldn’t sign you out. Please try again." });
    } finally {
      setSigningOut(false);
    }
  }

  if (!ready || !session) {
    return (
      <main className="page page-narrow">
        <p className="scores-empty-text">Loading…</p>
      </main>
    );
  }

  const username = session.user.user_metadata?.username;
  const name = session.user.user_metadata?.name;

  return (
    <main className="page page-narrow">
      <section className="auth-card">
        <h1 className="page-title">Settings</h1>
        <p className="card-description">
          {name ? `${name} · ` : ""}
          {username ? `@${username}` : session.user.email}
        </p>
        {session.user.email && (
          <p className="account-email">{session.user.email}</p>
        )}

        <h2>Sports in your nav</h2>
        <SportPreferencePicker
          key={sportIds?.join(",") ?? "empty"}
          initialSportIds={sportIds ?? []}
          description="Today still shows all sports. Only your tabs change."
          submitLabel="Save preferences"
          onSave={async (ids) => {
            await save(ids);
            setNotice({ type: "success", text: "Preferences saved." });
          }}
        />

        <button className="submit-button settings-sign-out" type="button" onClick={handleSignOut} disabled={signingOut}>
          {signingOut ? "Signing out…" : "Sign out"}
        </button>

        {notice && (
          <p className={`form-notice ${notice.type}`} role={notice.type === "error" ? "alert" : "status"}>
            {notice.text}
          </p>
        )}
      </section>
    </main>
  );
}