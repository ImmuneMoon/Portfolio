// Builds public/images/og-image.png, the 1200x630 picture that LinkedIn, Slack, Discord
// and other sites show when someone shares a link to fulllioncreativeworks.com.
//
// Layout: the site's dark background with a soft purple and teal glow, the name and a
// one-line summary on the left, and the Fulllion portrait in a purple ring on the right,
// matching the hero. Colors come from the dark theme in src/app/globals.css.
//
// Run: node scripts/make-og-image.mjs   (rerun after changing the portrait or the wording)

import sharp from 'sharp';
import path from 'node:path';

const WIDTH = 1200;
const HEIGHT = 630;
const PORTRAIT = path.join('public', 'images', 'portrait.png');
const OUTPUT = path.join('public', 'images', 'og-image.png');

// Dark theme tokens from globals.css: --background 240 6% 10%, --primary 275 80% 70%,
// --muted-foreground 0 0% 63.9%.
const BACKGROUND = '#17171a';
const PRIMARY = '#b77ef0';
const MUTED = '#a3a3a3';
const FOREGROUND = '#fafafa';

const TITLE_LINES = ['Fulllion', 'Creative Works'];
const SUMMARY_LINES = ['Web and desktop apps, browser extensions,', 'and technical guides.'];
const DOMAIN = 'fulllioncreativeworks.com';

const PORTRAIT_SIZE = 380;
const RING = 10;
const PORTRAIT_LEFT = 740;
const PORTRAIT_TOP = Math.round((HEIGHT - PORTRAIT_SIZE) / 2);

/** Background, glow, ring and text, drawn as one SVG layer under the portrait. */
function backgroundSvg() {
  const cx = PORTRAIT_LEFT + PORTRAIT_SIZE / 2;
  const cy = PORTRAIT_TOP + PORTRAIT_SIZE / 2;
  const text = (lines, y0, step, size, weight, fill) =>
    lines
      .map((line, i) => `<text x="80" y="${y0 + i * step}" font-family="Segoe UI, sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}">${line}</text>`)
      .join('');
  return `
<svg width="${WIDTH}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="purple" cx="20%" cy="15%" r="60%">
      <stop offset="0" stop-color="#7c3aed" stop-opacity="0.35"/>
      <stop offset="1" stop-color="#7c3aed" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="teal" cx="85%" cy="80%" r="55%">
      <stop offset="0" stop-color="#14b8a6" stop-opacity="0.25"/>
      <stop offset="1" stop-color="#14b8a6" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="${BACKGROUND}"/>
  <rect width="100%" height="100%" fill="url(#purple)"/>
  <rect width="100%" height="100%" fill="url(#teal)"/>
  <circle cx="${cx}" cy="${cy}" r="${PORTRAIT_SIZE / 2 + RING}" fill="${PRIMARY}"/>
  <circle cx="${cx}" cy="${cy}" r="${PORTRAIT_SIZE / 2 + RING + 34}" fill="none" stroke="${PRIMARY}" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="4 10"/>
  ${text(TITLE_LINES, 250, 86, 80, 700, FOREGROUND)}
  ${text(SUMMARY_LINES, 400, 42, 29, 400, MUTED)}
  <text x="80" y="540" font-family="Segoe UI, sans-serif" font-size="28" font-weight="600" fill="${PRIMARY}">${DOMAIN}</text>
</svg>`;
}

/** The portrait cut to a circle, so it sits inside the ring. */
async function roundPortrait() {
  const mask = Buffer.from(
    `<svg width="${PORTRAIT_SIZE}" height="${PORTRAIT_SIZE}"><circle cx="${PORTRAIT_SIZE / 2}" cy="${PORTRAIT_SIZE / 2}" r="${PORTRAIT_SIZE / 2}"/></svg>`,
  );
  return sharp(PORTRAIT)
    .resize(PORTRAIT_SIZE, PORTRAIT_SIZE)
    .composite([{ input: mask, blend: 'dest-in' }])
    .png()
    .toBuffer();
}

async function main() {
  const portrait = await roundPortrait();
  const info = await sharp(Buffer.from(backgroundSvg()))
    .composite([{ input: portrait, left: PORTRAIT_LEFT, top: PORTRAIT_TOP }])
    .png({ compressionLevel: 9 })
    .toFile(OUTPUT);
  console.log(`Wrote ${OUTPUT}: ${info.width}x${info.height}, ${Math.round(info.size / 1024)} KB`);
}

main().catch((error) => {
  console.error(`Could not build the preview image: ${error.message}`);
  process.exit(1);
});
