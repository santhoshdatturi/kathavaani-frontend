import { SignIn } from "@clerk/react";
import { Link } from "react-router";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { isClerkConfigured } from "@/lib/env";
import { AppErrorCode, ERROR_MESSAGES } from "@/lib/errors";

export function AuthPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="flex h-12 items-center justify-between border-b border-border px-6">
        <Link
          to="/"
          className="font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground"
        >
          Kathavaani
        </Link>
        <ThemeToggle />
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        {isClerkConfigured ? (
          <SignIn
            routing="hash"
            appearance={{
              elements: {
                cardBox: "rounded-xl shadow-none border border-border",
              },
            }}
          />
        ) : (
          <div className="w-full max-w-sm space-y-4 rounded-xl border border-border bg-card p-6 text-center">
            <h1 className="font-sans text-lg font-bold tracking-tighter">
              Authentication unavailable
            </h1>
            <p className="text-sm text-muted-foreground">
              {ERROR_MESSAGES[AppErrorCode.AUTHENTICATION_SERVICE_UNAVAILABLE]}
            </p>
            <Link to="/">
              <Button variant="outline" className="h-10 px-4 sm:h-9">
                Back to home
              </Button>
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
