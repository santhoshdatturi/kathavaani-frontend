import { useLayoutEffect, type ReactNode } from "react";
import { ArrowLeftIcon } from "lucide-react";
import { Link, useLocation } from "react-router";
import { BrandLogo } from "@/components/brand-logo";
import { BrandWordmark } from "@/components/brand-wordmark";
import { PublicFooter } from "@/components/public-footer";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

interface LegalPageLayoutProps {
  title: string;
  lastUpdated: string;
  summary: string;
  children: ReactNode;
}

export function LegalPageLayout({ title, lastUpdated, summary, children }: LegalPageLayoutProps) {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link to="/" className="flex min-w-0 items-center gap-2">
            <BrandLogo className="size-6 shrink-0" aria-hidden="true" />
            <BrandWordmark />
          </Link>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link to="/">
              <Button variant="outline" className="h-11 gap-1.5 rounded-xl px-3.5 sm:h-9">
                <ArrowLeftIcon className="size-4" aria-hidden="true" />
                <span>Home</span>
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
          <header className="space-y-4 border-b border-border pb-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <h1 className="font-sans text-3xl font-bold tracking-tighter text-foreground sm:text-4xl">
                {title}
              </h1>
              <div className="flex shrink-0 flex-col sm:items-end">
                <span className="font-sans text-xs text-muted-foreground">Last updated</span>
                <span className="font-sans text-sm font-medium text-foreground">{lastUpdated}</span>
              </div>
            </div>
            <p className="text-base leading-relaxed text-muted-foreground">{summary}</p>
          </header>

          <div className="mt-8 space-y-8">{children}</div>
        </article>
      </main>

      <PublicFooter />
    </div>
  );
}
