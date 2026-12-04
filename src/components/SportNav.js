"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useVisibleSports } from "@/context/UserPreferencesContext";

// Secondary navigation under the site header. Today is always shown; other tabs
// follow signed-in sport preferences.
export default function SportNav() {
  const pathname = usePathname();
  const visibleSports = useVisibleSports();
  const links = [
    { href: "/", label: "Today" },
    ...visibleSports.map((sport) => ({ href: `/sports/${sport.id}`, label: sport.name })),
  ];

  return (
    <nav className="sport-nav" aria-label="Sports">
      <div className="sport-nav-inner">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="sport-nav-link"
            aria-current={pathname === link.href ? "page" : undefined}
          >
            {link.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}