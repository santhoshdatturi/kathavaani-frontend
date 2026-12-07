import { useEffect } from "react";
import { env } from "@/lib/env";

export interface PageSeoMetadata {
  title: string;
  description: string;
  socialDescription: string;
  canonicalPath: string;
  robots: string;
}

const DEFAULT_DESCRIPTION =
  "Track customer credit and supplier payables by voice in 13 Indian languages. Review entries, keep voice notes, and send UPI QR reminders.";

const DEFAULT_SOCIAL_DESCRIPTION =
  "Voice-first katha in 13 Indian languages. Track customer credit, supplier payables, voice notes, and UPI QR reminders.";

const HOME_SEO: PageSeoMetadata = {
  title: "Katha Vaani — Voice-First Digital Katha & Credit Ledger",
  description: DEFAULT_DESCRIPTION,
  socialDescription: DEFAULT_SOCIAL_DESCRIPTION,
  canonicalPath: "/",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
};

export function resolveRouteSeo(pathname: string): PageSeoMetadata {
  const normalized = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");

  if (normalized === "/") {
    return HOME_SEO;
  }

  if (normalized === "/privacy") {
    return {
      title: "Privacy Policy — Katha Vaani",
      description:
        "Learn how Katha Vaani handles your account details, shop ledger records, and voice recordings.",
      socialDescription:
        "Learn how Katha Vaani handles your account details, shop ledger records, and voice recordings.",
      canonicalPath: "/privacy",
      robots: "index, follow",
    };
  }

  if (normalized === "/terms") {
    return {
      title: "Terms of Use — Katha Vaani",
      description:
        "Read the terms governing your use of Katha Vaani's voice-first digital katha and UPI payment reminder tools.",
      socialDescription:
        "Read the terms governing your use of Katha Vaani's voice-first digital katha and UPI payment reminder tools.",
      canonicalPath: "/terms",
      robots: "index, follow",
    };
  }

  if (normalized.startsWith("/sign-in")) {
    return {
      title: "Sign In — Katha Vaani",
      description: "Sign in to your Katha Vaani voice-first digital katha and credit ledger.",
      socialDescription: "Sign in to your Katha Vaani voice-first digital katha.",
      canonicalPath: "/sign-in",
      robots: "noindex, nofollow",
    };
  }

  if (normalized.startsWith("/sign-up")) {
    return {
      title: "Start Your Free Katha — Katha Vaani",
      description:
        "Create a free Katha Vaani account to track customer credit and supplier payables by voice.",
      socialDescription: "Create a free Katha Vaani account to track credit by voice.",
      canonicalPath: "/sign-up",
      robots: "noindex, nofollow",
    };
  }

  if (normalized === "/ledger") {
    return {
      title: "Ledger — Katha Vaani",
      description: DEFAULT_DESCRIPTION,
      socialDescription: DEFAULT_SOCIAL_DESCRIPTION,
      canonicalPath: "/ledger",
      robots: "noindex, nofollow",
    };
  }

  if (normalized === "/dashboard") {
    return {
      title: "Overview — Katha Vaani",
      description: DEFAULT_DESCRIPTION,
      socialDescription: DEFAULT_SOCIAL_DESCRIPTION,
      canonicalPath: "/dashboard",
      robots: "noindex, nofollow",
    };
  }

  if (normalized === "/history") {
    return {
      title: "History — Katha Vaani",
      description: DEFAULT_DESCRIPTION,
      socialDescription: DEFAULT_SOCIAL_DESCRIPTION,
      canonicalPath: "/history",
      robots: "noindex, nofollow",
    };
  }

  if (normalized.startsWith("/customers/")) {
    return {
      title: "Customer Ledger — Katha Vaani",
      description: DEFAULT_DESCRIPTION,
      socialDescription: DEFAULT_SOCIAL_DESCRIPTION,
      canonicalPath: normalized,
      robots: "noindex, nofollow",
    };
  }

  if (normalized.startsWith("/suppliers/")) {
    return {
      title: "Supplier Ledger — Katha Vaani",
      description: DEFAULT_DESCRIPTION,
      socialDescription: DEFAULT_SOCIAL_DESCRIPTION,
      canonicalPath: normalized,
      robots: "noindex, nofollow",
    };
  }

  if (normalized === "/settings") {
    return {
      title: "Settings — Katha Vaani",
      description: DEFAULT_DESCRIPTION,
      socialDescription: DEFAULT_SOCIAL_DESCRIPTION,
      canonicalPath: "/settings",
      robots: "noindex, nofollow",
    };
  }

  return HOME_SEO;
}

function upsertMetaTag(attr: "name" | "property", key: string, content: string): void {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attr, key);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

function upsertCanonicalLink(href: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

export function useRouteSeo(pathname: string): void {
  useEffect(() => {
    const seo = resolveRouteSeo(pathname);
    const canonicalUrl = `${env.VITE_SITE_URL}${seo.canonicalPath}`;

    document.title = seo.title;
    upsertCanonicalLink(canonicalUrl);
    upsertMetaTag("name", "description", seo.description);
    upsertMetaTag("name", "robots", seo.robots);
    upsertMetaTag("property", "og:url", canonicalUrl);
    upsertMetaTag("property", "og:title", seo.title);
    upsertMetaTag("property", "og:description", seo.socialDescription);
    upsertMetaTag("name", "twitter:title", seo.title);
    upsertMetaTag("name", "twitter:description", seo.socialDescription);
  }, [pathname]);
}
