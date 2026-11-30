"use client";

import { OnboardingGate, UserPreferencesProvider } from "@/context/UserPreferencesContext";

export default function AppProviders({ children }) {
  return (
    <UserPreferencesProvider>
      <OnboardingGate>{children}</OnboardingGate>
    </UserPreferencesProvider>
  );
}