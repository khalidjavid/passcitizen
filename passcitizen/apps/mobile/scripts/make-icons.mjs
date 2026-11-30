// Draws the PassCitizen icon from code and writes every size the stores and the web need.
// Run from apps/mobile:  node scripts/make-icons.mjs
// Change the artwork here (colours, shapes), re-run, and every file updates together.
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const NAVY = "#17407a";
const NAVY_DARK = "#0d2a52";
const SKY = "#8fb3e6";
const WHITE = "#ffffff";

// The mark: a speech bubble (the tutor) with a tick (passing the test), and a second bubble behind
// it for "another language". Drawn on a 1024 grid, centred on 512,512.
function mark({ mono = false } = {}) {
  const back = mono ? "" : `<path fill="${SKY}" d="M462 168h300a110 110 0 0 1 110 110v150a110 110 0 0 1-110 110h-10l38 92-128-92H462a110 110 0 0 1-110-110V278a110 110 0 0 1 110-110z"/>`;
  const bubble = `M282 300h420a120 120 0 0 1 120 120v230a120 120 0 0 1-120 120H452l-150 112 26-112h-46a120 120 0 0 1-120-120V420a120 120 0 0 1 120-120z`;
  const tick = `M380 540l100 100 190-210`;
  if (mono) {
    return `<defs><mask id="m"><rect width="1024" height="1024" fill="#fff"/><path d="${tick}" fill="none" stroke="#000" stroke-width="84" stroke-linecap="round" stroke-linejoin="round"/></mask></defs>
      <path fill="${WHITE}" mask="url(#m)" d="${bubble}"/>`;
  }
  return `${back}
    <path fill="${WHITE}" d="${bubble}"/>
    <path d="${tick}" fill="none" stroke="${NAVY}" stroke-width="84" stroke-linecap="round" stroke-linejoin="round"/>`;
}

const bg = (rx = 0) => `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${NAVY}"/><stop offset="1" stop-color="${NAVY_DARK}"/></linearGradient></defs>
  <rect width="1024" height="1024" rx="${rx}" fill="url(#g)"/>`;

const svg = (body, w = 1024, h = 1024, view = "0 0 1024 1024") =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${view}">${body}</svg>`);

// Scale the mark around the centre (Android keeps only the middle of adaptive icons visible).
const scaled = (s, body) => `<g transform="translate(512 512) scale(${s}) translate(-512 -512)">${body}</g>`;

async function png(buf, file, size, { flatten } = {}) {
  let img = sharp(buf, { density: 300 }).resize(size, size);
  if (flatten) img = img.flatten({ background: flatten });
  await img.png({ compressionLevel: 9 }).toFile(file);
  console.log("wrote", file, `${size}px`);
}

mkdirSync("assets", { recursive: true });
mkdirSync("../../store/graphics", { recursive: true });
mkdirSync("../web/app", { recursive: true });

const full = svg(bg() + scaled(0.92, mark()));
const rounded = svg(bg(230) + scaled(0.92, mark()));

// iOS: square, no transparency (Apple rounds the corners itself).
await png(full, "assets/icon.png", 1024, { flatten: NAVY });
// Android adaptive icon: separate background and foreground layers, plus a one-colour version
// for themed icons on Android 13+. The foreground stays inside the central safe zone.
await png(svg(bg()), "assets/android-icon-background.png", 512);
await png(svg(scaled(0.62, mark())), "assets/android-icon-foreground.png", 512);
await png(svg(scaled(0.62, mark({ mono: true }))), "assets/android-icon-monochrome.png", 432);
// Splash screen and web favicon.
await png(rounded, "assets/splash-icon.png", 1024);
await png(rounded, "assets/favicon.png", 48);
// Website (Next.js picks these up by file name).
await png(rounded, "../web/app/icon.png", 256);
await png(full, "../web/app/apple-icon.png", 180, { flatten: NAVY });
// Google Play store icon (512, no transparency).
await png(full, "../../store/graphics/play-icon-512.png", 512, { flatten: NAVY });

// Google Play feature graphic, 1024 x 500.
const feature = `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${NAVY}"/><stop offset="1" stop-color="${NAVY_DARK}"/></linearGradient></defs>
  <rect width="1024" height="500" fill="url(#g)"/>
  <g transform="translate(40 50) scale(0.39)">${mark()}</g>
  <text x="460" y="215" fill="${WHITE}" font-family="Segoe UI, Arial, sans-serif" font-size="68" font-weight="700">PassCitizen</text>
  <text x="462" y="285" fill="${SKY}" font-family="Segoe UI, Arial, sans-serif" font-size="34">Life in the UK test practice</text>
  <text x="462" y="335" fill="${SKY}" font-family="Segoe UI, Arial, sans-serif" font-size="34">explained in your language</text>`;
await sharp(svg(feature, 1024, 500, "0 0 1024 500")).png().toFile("../../store/graphics/play-feature-1024x500.png");
console.log("wrote ../../store/graphics/play-feature-1024x500.png");
