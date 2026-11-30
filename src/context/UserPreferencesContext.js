"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { fetchPreferences, savePreferences } from "@/api/UserAPI";
import { getSupabaseClient } from "@/utils/supabaseClient";
import { SCORED_SPORTS } from "@/utils/sports";

const UserPreferencesContext = createContext(null);

const ONBOARDING_ALLOWLIST = ["/login", "/onboarding"];

function UserPreferencesProvider({ children }) {
  const [session, setSession] = useState(null);
  const [sportIds, setSportIds] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [prefsLoading, setPrefsLoading] = useState(false);

  const loadPreferences = useCallback(async () => {
    setPrefsLoading(true);
    try {
      const { sportIds: ids } = await fetchPreferences();
      setSportIds(ids);
    } catch {
      setSportIds(null);
    } finally {
      setPrefsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const supabase = getSupabaseClient();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      if (!nextSession) setSportIds(null);
    });

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session ?? null);
      setAuthLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!session) {
      setSportIds(null);
      setPrefsLoading(false);
      return;
    }
    loadPreferences();
  }, [session, authLoading, loadPreferences]);

  const save = useCallback(async (ids) => {
    const { sportIds: saved } = await savePreferences(ids);
    setSportIds(saved);
    return saved;
  }, []);

  const ready = !authLoading && (!session || !prefsLoading);
  const onboardingComplete = Boolean(
    session && Array.isArray(sportIds) && sportIds.length > 0
  );

  const canViewSport = useCallback((sportId) => {
    if (!session) return true;
    if (!onboardingComplete) return false;
    return sportIds.includes(sportId);
  }, [session, sportIds, onboardingComplete]);

  const value = useMemo(() => ({
    session,
    user: session?.user ?? null,
    sportIds,
    ready,
    onboardingComplete,
    prefsLoading,
    refresh: loadPreferences,
    save,
    canViewSport,
  }), [session, sportIds, ready, onboardingComplete, prefsLoading, loadPreferences, save, canViewSport]);

  return (
    <UserPreferencesContext.Provider value={value}>
      {children}
    </UserPreferencesContext.Provider>
  );
}

function useUserPreferences() {
  const context = useContext(UserPreferencesContext);
  if (!context) {
    throw new Error("useUserPreferences must be used within UserPreferencesProvider");
  }
  return context;
}

function useVisibleSports() {
  const { session, sportIds, onboardingComplete } = useUserPreferences();
  return useMemo(() => {
    if (!session) return SCORED_SPORTS;
    if (!onboardingComplete) return [];
    const allowed = new Set(sportIds);
    return SCORED_SPORTS.filter((sport) => allowed.has(sport.id));
  }, [session, sportIds, onboardingComplete]);
}

function OnboardingGate({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { session, ready, onboardingComplete } = useUserPreferences();

  useEffect(() => {
    if (!ready) return;
    if (!session || onboardingComplete) return;
    if (ONBOARDING_ALLOWLIST.some((path) => pathname === path || pathname.startsWith(`${path}/`))) {
      return;
    }
    router.replace("/onboarding");
  }, [ready, session, onboardingComplete, pathname, router]);

  return children;
}

export { UserPreferencesProvider, useUserPreferences, useVisibleSports, OnboardingGate };