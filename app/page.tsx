"use client";

import { useAuth } from "@/hooks/use-auth";
import { LoginPage } from "@/components/login-page";
import { Dashboard } from "@/components/dashboard";
import { ThemeProvider } from "@/components/theme-provider";
import { Loader2 } from "lucide-react";

function AppContent() {
  const { user, loading, signInWithGoogle, signOut } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--muted-fg)]" />
      </div>
    );
  }

  return user ? (
    <Dashboard user={user} onSignOut={signOut} />
  ) : (
    <LoginPage onSignIn={signInWithGoogle} loading={loading} />
  );
}

export default function Home() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
