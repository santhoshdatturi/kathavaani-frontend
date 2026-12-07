import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const PUBLIC_DIR = path.resolve(import.meta.dirname, "..", "public");

function makeSocialCardSvg(width, height) {
  const isCompact = height <= 600;
  const bottomY = height - (isCompact ? 96 : 102);
  const contentAreaHeight = bottomY - 36;
  const mainCenterY = contentAreaHeight / 2 + 4;
  const leftCenterX = 382;
  const rightStartX = 676;

  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" xmlns="http://www.w3.org/2000/svg">
  <!-- Solid Light Background -->
  <rect width="${width}" height="${height}" fill="#f6fbf8" />

  <!-- Left Column: Larger Logo + Playful Floating Icons + Larger Wordmark -->
  <g transform="translate(${leftCenterX}, ${mainCenterY + 38})">
    <!-- Subtle decorative ring behind logo -->
    <circle cx="0" cy="-62" r="134" stroke="#10b981" stroke-opacity="0.14" stroke-width="1.5" stroke-dasharray="6 8" />

    <!-- Main Logo Card (larger) -->
    <rect x="-94" y="-156" width="188" height="188" rx="44" fill="#ffffff" stroke="#cde4d6" stroke-width="2.2" />
    <g transform="translate(-58, -120) scale(3.625)">
      <rect x="3.5" y="5.5" width="14.5" height="21" rx="2.5" stroke="#142019" stroke-width="2.1" />
      <path d="M8 5.5V26.5" stroke="#142019" stroke-width="1.7" stroke-opacity="0.55" />
      <path d="M11 11.5H15M11 16H14" stroke="#142019" stroke-width="1.7" stroke-linecap="round" stroke-opacity="0.65" />
      <path d="M21.5 11.5C24 14 24 18 21.5 20.5" stroke="#15803d" stroke-width="2.2" stroke-linecap="round" />
      <path d="M25.5 8C29.5 12 29.5 20 25.5 24" stroke="#15803d" stroke-width="2.2" stroke-linecap="round" />
    </g>

    <!-- Playful Floating Icon 1: Microphone (top-left) -->
    <g transform="translate(-128, -142) rotate(-10)">
      <rect x="-26" y="-26" width="52" height="52" rx="16" fill="#ffffff" stroke="#cde4d6" stroke-width="1.8" />
      <rect x="-5" y="-13" width="10" height="16" rx="5" stroke="#15803d" stroke-width="2.2" />
      <path d="M-10 -2C-10 3.52285 -5.52285 8 0 8C5.52285 8 10 3.52285 10 -2" stroke="#15803d" stroke-width="2.2" stroke-linecap="round" />
      <path d="M0 8V13M-5 13H5" stroke="#15803d" stroke-width="2.2" stroke-linecap="round" />
    </g>

    <!-- Playful Floating Icon 2: Rupee Badge (top-right) -->
    <g transform="translate(126, -124) rotate(8)">
      <rect x="-26" y="-26" width="52" height="52" rx="16" fill="#15803d" />
      <text x="0" y="10" text-anchor="middle" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="800">₹</text>
    </g>

    <!-- Playful Floating Icon 3: Audio Waveform / Voice Note (bottom-right) -->
    <g transform="translate(122, 16) rotate(-6)">
      <rect x="-25" y="-25" width="50" height="50" rx="15" fill="#ffffff" stroke="#cde4d6" stroke-width="1.8" />
      <rect x="-12" y="-5" width="4" height="10" rx="2" fill="#15803d" opacity="0.6" />
      <rect x="-5" y="-11" width="4" height="22" rx="2" fill="#15803d" />
      <rect x="2" y="-8" width="4" height="16" rx="2" fill="#15803d" opacity="0.85" />
      <rect x="9" y="-4" width="4" height="8" rx="2" fill="#15803d" opacity="0.6" />
    </g>

    <!-- Playful Floating Icon 4: Check / Approve Spark (bottom-left) -->
    <g transform="translate(-124, 10) rotate(6)">
      <rect x="-24" y="-24" width="48" height="48" rx="15" fill="#dcfce7" stroke="#b6e7c8" stroke-width="1.8" />
      <path d="M-8 1L-2 7L9 -6" stroke="#15803d" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
    </g>

    <!-- Larger Wordmark with green Vaani -->
    <text x="0" y="104" text-anchor="middle" fill="#111c15" font-family="Segoe UI, Arial, sans-serif" font-size="56" font-weight="800" letter-spacing="-1.4">Katha <tspan fill="#15803d">Vaani</tspan></text>
  </g>

  <!-- Right Column: Speak, Glance, Approve -->
  <g transform="translate(${rightStartX}, ${mainCenterY})">
    <text x="0" y="-66" fill="#111c15" font-family="Segoe UI, Arial, sans-serif" font-size="76" font-weight="800" letter-spacing="-2">Speak,</text>
    <text x="0" y="24" fill="#111c15" font-family="Segoe UI, Arial, sans-serif" font-size="76" font-weight="800" letter-spacing="-2">Glance,</text>
    <text x="0" y="114" fill="#15803d" font-family="Segoe UI, Arial, sans-serif" font-size="76" font-weight="800" letter-spacing="-2">Approve</text>
  </g>

  <!-- Bottom Line (no divider) -->
  <text x="${width / 2}" y="${bottomY}" text-anchor="middle" fill="#354b3e" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="600" letter-spacing="-0.3">Track credit easily, given or taken.</text>
</svg>`;
}

function makeBrandIconSvg(size, { withBackground = true } = {}) {
  const bg = withBackground ? `<rect width="32" height="32" rx="7" fill="#0a110d" />` : "";
  const transform = withBackground
    ? ` transform="translate(16, 16) scale(0.78) translate(-16, -16)"`
    : "";

  return `<svg width="${size}" height="${size}" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
  ${bg}
  <g${transform}>
    <rect x="3.5" y="5.5" width="14.5" height="21" rx="2.5" stroke="#f1f1f1" stroke-width="2.1" />
    <path d="M8 5.5V26.5" stroke="#f1f1f1" stroke-width="1.7" stroke-opacity="0.55" />
    <path d="M11 11.5H15M11 16H14" stroke="#f1f1f1" stroke-width="1.7" stroke-linecap="round" stroke-opacity="0.65" />
    <path d="M21.5 11.5C24 14 24 18 21.5 20.5" stroke="#34d399" stroke-width="2.2" stroke-linecap="round" />
    <path d="M25.5 8C29.5 12 29.5 20 25.5 24" stroke="#34d399" stroke-width="2.2" stroke-linecap="round" />
  </g>
</svg>`;
}

async function renderJpeg(svg, width, height, filename) {
  const target = path.join(PUBLIC_DIR, filename);
  const buffer = await sharp(Buffer.from(svg))
    .resize(width, height)
    .flatten({ background: "#f6fbf8" })
    .jpeg({ quality: 88, mozjpeg: true })
    .toBuffer();
  writeFileSync(target, buffer);
  console.log(
    `Generated public/${filename} (${width}x${height}, ${(buffer.length / 1024).toFixed(1)} KB)`,
  );
}

async function renderPng(svg, width, height, filename) {
  const target = path.join(PUBLIC_DIR, filename);
  const buffer = await sharp(Buffer.from(svg))
    .resize(width, height)
    .png({ quality: 95 })
    .toBuffer();
  writeFileSync(target, buffer);
  console.log(`Generated public/${filename} (${width}x${height})`);
}

async function main() {
  mkdirSync(PUBLIC_DIR, { recursive: true });

  await renderJpeg(makeSocialCardSvg(1200, 630), 1200, 630, "og-image.jpg");
  await renderJpeg(makeSocialCardSvg(1200, 600), 1200, 600, "twitter-image.jpg");
  await renderPng(makeBrandIconSvg(180), 180, 180, "apple-touch-icon.png");
  await renderPng(makeBrandIconSvg(192), 192, 192, "icon-192.png");
  await renderPng(makeBrandIconSvg(512), 512, 512, "icon-512.png");

  writeFileSync(
    path.join(PUBLIC_DIR, "favicon.svg"),
    makeBrandIconSvg(32, { withBackground: false }),
    "utf8",
  );
  console.log("Generated public/favicon.svg");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
