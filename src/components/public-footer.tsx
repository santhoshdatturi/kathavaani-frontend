import { Link } from "react-router";
import { BrandLogo } from "@/components/brand-logo";
import { BrandWordmark } from "@/components/brand-wordmark";

export function PublicFooter() {
  return (
    <footer className="border-t border-border py-6">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
        <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-4">
          <Link to="/" className="flex min-h-11 items-center gap-2 sm:min-h-0">
            <BrandLogo className="size-5 shrink-0" aria-hidden="true" />
            <BrandWordmark />
          </Link>
          <p className="font-sans text-xs text-muted-foreground">
            Voice-first credit ledger for your shop.
          </p>
        </div>

        <nav aria-label="Legal" className="flex items-center gap-4 text-xs text-muted-foreground">
          <Link
            to="/privacy"
            className="inline-flex min-h-11 items-center px-1 transition-colors hover:text-foreground sm:min-h-0"
          >
            Privacy Policy
          </Link>
          <span aria-hidden="true" className="text-border">
            •
          </span>
          <Link
            to="/terms"
            className="inline-flex min-h-11 items-center px-1 transition-colors hover:text-foreground sm:min-h-0"
          >
            Terms of Use
          </Link>
        </nav>
      </div>
    </footer>
  );
}
