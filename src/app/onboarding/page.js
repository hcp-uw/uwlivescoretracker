"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import SportPreferencePicker from "@/components/SportPreferencePicker";
import { useUserPreferences } from "@/context/UserPreferencesContext";

export default function OnboardingPage() {
  const router = useRouter();
  const { session, ready, onboardingComplete, save } = useUserPreferences();

  useEffect(() => {
    if (!ready) return;
    if (!session) router.replace("/login");
    else if (onboardingComplete) router.replace("/");
  }, [ready, session, onboardingComplete, router]);

  if (!ready || !session || onboardingComplete) {
    return (
      <main className="page page-narrow">
        <p className="scores-empty-text">Loading…</p>
      </main>
    );
  }

  return (
    <main className="page page-narrow">
      <section className="auth-card">
        <h1 className="page-title">Choose your sports</h1>
        <SportPreferencePicker
          description="Pick the sports you want in your nav. You can change this anytime in Settings. Today always shows every sport."
          submitLabel="Continue"
          onSave={async (sportIds) => {
            await save(sportIds);
            router.replace("/");
          }}
        />
      </section>
    </main>
  );
}