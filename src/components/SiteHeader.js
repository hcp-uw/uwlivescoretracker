"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import SportSearch from "@/components/SportSearch";
import { useUserPreferences } from "@/context/UserPreferencesContext";

// Sport links live in SportNav below this bar.
export default function SiteHeader() {
  const pathname = usePathname();
  const { session } = useUserPreferences();

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link className="brand" href="/" aria-label="UW Score Tracker home">
          <span className="brand-mark" aria-hidden="true">W</span>
          <span className="brand-text">
            <span className="brand-name">UW Score Tracker</span>
            <span className="brand-tagline">University of Washington</span>
          </span>
        </Link>
        <div className="site-header-actions">
          <SportSearch />
          <nav className="site-nav" aria-label="Main">
            {session ? (
              <Link
                href="/settings"
                className="site-nav-link sign-in-link"
                aria-current={pathname === "/settings" ? "page" : undefined}
              >
                Settings
              </Link>
            ) : (
              <Link
                href="/login"
                className="site-nav-link sign-in-link"
                aria-current={pathname === "/login" ? "page" : undefined}
              >
                Sign in
              </Link>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}