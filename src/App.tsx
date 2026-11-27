import { useEffect, useRef } from "react";
import { useAuth, UserButton } from "@clerk/react";
import { Loader2Icon } from "lucide-react";
import { Link, Navigate, Route, Routes } from "react-router";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { useApi } from "@/hooks/use-api";
import { AuthPage } from "@/pages/auth-page";

function FullscreenLoading({ label }: { label: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Loader2Icon className="size-4 animate-spin" aria-hidden="true" />
        <span>{label}</span>
      </div>
    </div>
  );
}

export function HomePage({ isSignedIn = false }: { isSignedIn?: boolean }) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="flex h-16 items-center justify-between border-b border-border px-6">
        <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
          Kathavaani
        </span>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {isSignedIn ? (
            <UserButton />
          ) : (
            <Link to="/auth">
              <Button variant="outline" size="sm">
                Sign in
              </Button>
            </Link>
          )}
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-6">
        <div className="max-w-md space-y-2 text-center">
          <h1 className="font-sans text-2xl font-bold tracking-tighter">Kathavaani</h1>
          <p className="text-sm text-muted-foreground">Workspace ready.</p>
        </div>
      </main>
    </div>
  );
}

function App() {
  const { isLoaded: isAuthLoaded, isSignedIn, userId } = useAuth();
  const api = useApi();
  const syncedUserRef = useRef<string | null>(null);

  useEffect(() => {
    if (!import.meta.env.DEV || !isSignedIn || !userId) {
      return;
    }
    if (syncedUserRef.current === userId) {
      return;
    }
    syncedUserRef.current = userId;
    api.syncDevSession().catch(() => {
      // Dev fallback sync; production relies on Clerk webhooks
    });
  }, [api, isSignedIn, userId]);

  if (!isAuthLoaded) {
    return <FullscreenLoading label="Loading session" />;
  }

  return (
    <Routes>
      <Route path="/" element={<HomePage isSignedIn={Boolean(isSignedIn)} />} />
      <Route path="/auth" element={isSignedIn ? <Navigate to="/" replace /> : <AuthPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
