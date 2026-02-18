"use client";

import { Bookmark, LogOut } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { AddBookmarkForm } from "@/components/add-bookmark-form";
import { BookmarkList } from "@/components/bookmark-list";
import { useBookmarks } from "@/hooks/use-bookmarks";
import type { User } from "@supabase/supabase-js";

interface DashboardProps {
  user: User;
  onSignOut: () => void;
}

function getUserDisplayName(user: User): string {
  return (
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.email?.split("@")[0] ||
    "User"
  );
}

function getUserAvatar(user: User): string {
  return user.user_metadata?.avatar_url || user.user_metadata?.picture || "";
}

function getUserInitials(user: User): string {
  const name = getUserDisplayName(user);
  return name
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function Dashboard({ user, onSignOut }: DashboardProps) {
  const { bookmarks, loading, error, addBookmark, deleteBookmark } =
    useBookmarks(user.id);
  const avatarUrl = getUserAvatar(user);

  return (
    <div className="min-h-screen">
      <header className="border-b sticky top-0 z-50 bg-[var(--background)]/95 backdrop-blur supports-[backdrop-filter]:bg-[var(--background)]/60">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-2">
            <Bookmark className="h-5 w-5 text-[var(--primary)]" />
            <h1 className="font-bold text-lg">Smart Bookmarks</h1>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <div className="flex items-center gap-2">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={getUserDisplayName(user)}
                  className="h-8 w-8 rounded-full"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="h-8 w-8 rounded-full bg-[var(--muted)] flex items-center justify-center text-xs font-medium">
                  {getUserInitials(user)}
                </div>
              )}
              <span className="text-sm font-medium hidden sm:inline">
                {getUserDisplayName(user)}
              </span>
            </div>
            <button
              onClick={onSignOut}
              className="inline-flex items-center justify-center rounded-md h-9 w-9 hover:bg-[var(--muted)] transition-colors"
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        <AddBookmarkForm onAdd={addBookmark} />

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-medium text-[var(--muted-fg)]">
              Your Bookmarks
              {!loading && bookmarks.length > 0 && (
                <span className="ml-1.5">({bookmarks.length})</span>
              )}
            </h2>
          </div>
          <BookmarkList
            bookmarks={bookmarks}
            loading={loading}
            error={error}
            onDelete={deleteBookmark}
          />
        </div>
      </main>
    </div>
  );
}
