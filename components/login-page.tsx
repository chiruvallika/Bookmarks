"use client";

import { Bookmark } from "lucide-react";
import { SiGoogle } from "react-icons/si";
import { ThemeToggle } from "@/components/theme-toggle";

interface LoginPageProps {
  onSignIn: () => void;
  loading: boolean;
}

export function LoginPage({ onSignIn, loading }: LoginPageProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="flex items-center justify-end gap-2 p-4">
        <ThemeToggle />
      </header>

      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center space-y-3">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-lg bg-[var(--primary)]/10 mb-2">
              <Bookmark className="h-8 w-8 text-[var(--primary)]" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight">
              Smart Bookmarks
            </h1>
            <p className="text-[var(--muted-fg)] text-base max-w-sm mx-auto">
              Save, organize, and access your favorite links from anywhere.
              Real-time sync across all your devices.
            </p>
          </div>

          <div className="rounded-lg border bg-[var(--card)] p-6">
            <div className="space-y-4">
              <div className="text-center space-y-1">
                <h2 className="text-lg font-semibold">Get Started</h2>
                <p className="text-sm text-[var(--muted-fg)]">
                  Sign in with your Google account to continue
                </p>
              </div>

              <button
                onClick={onSignIn}
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-[var(--primary)] text-[var(--primary-fg)] px-4 h-10 text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                <SiGoogle className="h-4 w-4" />
                {loading ? "Signing in..." : "Continue with Google"}
              </button>

              <p className="text-xs text-center text-[var(--muted-fg)]">
                Your bookmarks are private and only visible to you
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="space-y-1">
              <div className="text-2xl font-bold text-[var(--primary)]">
                Real-time
              </div>
              <p className="text-xs text-[var(--muted-fg)]">Instant sync</p>
            </div>
            <div className="space-y-1">
              <div className="text-2xl font-bold text-[var(--primary)]">
                Private
              </div>
              <p className="text-xs text-[var(--muted-fg)]">Your eyes only</p>
            </div>
            <div className="space-y-1">
              <div className="text-2xl font-bold text-[var(--primary)]">
                Simple
              </div>
              <p className="text-xs text-[var(--muted-fg)]">No clutter</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
