"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Dashboard" },
  { href: "/log-trip", label: "Log a Trip" },
  { href: "/take-action", label: "Take Action" },
  { href: "/about", label: "About Us" },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <svg
                className="h-6 w-6 text-primary"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 21c0-5 2-11 9-13 5-1.5 9-1 9-1s.5 4-1 9c-2 7-8 9-13 9a8 8 0 01-4-1z"
                />
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 21c3-6 7-9 12-11" />
              </svg>
            </div>
            <div>
              <p className="text-2xl font-bold tracking-tight text-foreground">
                CO₂ Emissions Tracker
              </p>
              <p className="text-sm text-muted-foreground">Ultimate Frisbee Travel Impact</p>
            </div>
          </Link>

          <nav className="flex flex-wrap gap-1">
            {NAV.map((item) => {
              const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
