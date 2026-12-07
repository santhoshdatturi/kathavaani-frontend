import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, lazyPlugins, loadEnv, type Plugin } from "vite-plus";
import tailwindcss from "@tailwindcss/vite";

const DEFAULT_SITE_URL = "https://kathavaani.vercel.app";

function resolveSiteUrl(rawUrl: string | undefined): string {
  const candidate = (rawUrl || DEFAULT_SITE_URL).trim().replace(/\/+$/, "");
  return candidate || DEFAULT_SITE_URL;
}

function buildRobotsTxt(siteUrl: string): string {
  return [
    "User-agent: *",
    "Allow: /",
    "Disallow: /ledger",
    "Disallow: /dashboard",
    "Disallow: /history",
    "Disallow: /customers/",
    "Disallow: /suppliers/",
    "Disallow: /settings",
    "Disallow: /sign-in",
    "Disallow: /sign-up",
    "",
    `Sitemap: ${siteUrl}/sitemap.xml`,
    "",
  ].join("\n");
}

function buildSitemapXml(siteUrl: string): string {
  const routes = [
    { path: "/", changefreq: "weekly", priority: "1.0" },
    { path: "/privacy", changefreq: "monthly", priority: "0.4" },
    { path: "/terms", changefreq: "monthly", priority: "0.4" },
  ];

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...routes.flatMap((route) => [
      "  <url>",
      `    <loc>${siteUrl}${route.path}</loc>`,
      `    <changefreq>${route.changefreq}</changefreq>`,
      `    <priority>${route.priority}</priority>`,
      "  </url>",
    ]),
    "</urlset>",
    "",
  ].join("\n");
}

function seoPlugin(): Plugin {
  let siteUrl = DEFAULT_SITE_URL;

  return {
    name: "kathavaani-seo",
    configResolved(config) {
      const loaded = loadEnv(config.mode, config.root, "VITE_");
      siteUrl = resolveSiteUrl(loaded.VITE_SITE_URL || process.env.VITE_SITE_URL);
    },
    transformIndexHtml(html) {
      return html.replaceAll("__KATHAVAANI_SITE_URL__", siteUrl);
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url === "/robots.txt") {
          res.setHeader("Content-Type", "text/plain; charset=utf-8");
          res.end(buildRobotsTxt(siteUrl));
          return;
        }
        if (req.url === "/sitemap.xml") {
          res.setHeader("Content-Type", "application/xml; charset=utf-8");
          res.end(buildSitemapXml(siteUrl));
          return;
        }
        next();
      });
    },
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "robots.txt",
        source: buildRobotsTxt(siteUrl),
      });
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: buildSitemapXml(siteUrl),
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  staged: {
    "*": "vp check --fix",
  },
  fmt: {},
  lint: {
    plugins: ["react", "typescript", "oxc"],
    rules: {
      "react/rules-of-hooks": "error",
      "react/only-export-components": [
        "warn",
        {
          allowConstantExport: true,
        },
      ],
      "vite-plus/prefer-vite-plus-imports": "error",
    },
    options: {
      typeAware: true,
      typeCheck: true,
    },
    jsPlugins: [
      {
        name: "vite-plus",
        specifier: "vite-plus/oxlint-plugin",
      },
    ],
    overrides: [
      {
        files: ["src/components/ui/**"],
        rules: {
          "react/only-export-components": "off",
        },
      },
    ],
  },
  plugins: lazyPlugins(() => [react(), tailwindcss(), seoPlugin()]),
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
});
