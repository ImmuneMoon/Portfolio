// Guard for wording on the home page that Fulllion approved word for word.
//
// What it checks, after `npm run build`, in the built home page:
//   1. The Waypoint project card uses the product's name, "Waypoint VTT™" (renamed
//      2026-11-22), carries the studio credit, and links waypointvtt.com and its download
//      page, never the GitHub repo, which is going private.
//   2. The hero says how the software is built, in the wording approved for LinkedIn.
//   3. The link preview names the 1200x630 og-image.png and asks for a large card.
//
// The expected text is written out here instead of imported from the components, so an
// accidental edit to the page shows up as a failure.
//
// Run: npm run build, then npm run check:content   (exits 1 on any failure, logging each step)

import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const HOME_HTML = path.join(process.cwd(), '.next', 'server', 'app', 'index.html');

/** Text that must appear in the built page. React escapes apostrophes, so compare decoded text. */
const REQUIRED_TEXT = [
  ['Waypoint card name', 'Waypoint VTT™'],
  ['Waypoint studio credit', 'Created by Nucleus Studio™, developed and published by Fulllion Creative Works, LLC.'],
  [
    'hero line on building with AI tools',
    'I design each product, write the specs, and direct AI coding tools to build it (Claude Code now, Google Antigravity before it). Then I test, fix, ship the releases and keep them running.',
  ],
];

/** Links the Waypoint card must have, and the one it must not. */
const REQUIRED_LINKS = ['https://waypointvtt.com/', 'https://waypointvtt.com/download'];
const FORBIDDEN_LINK = 'https://github.com/ImmuneMoon/Waypoint';

/** The link preview image (built by scripts/make-og-image.mjs) and the site it's served from. */
const SITE = 'https://fulllioncreativeworks.com';
const PREVIEW_IMAGE = '/images/og-image.png';

/** Turns the HTML entities React writes for quotes and ampersands back into characters. */
function decodeEntities(html) {
  return html
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&');
}

async function main() {
  console.log(`Reading ${path.relative(process.cwd(), HOME_HTML)}`);
  let html;
  try {
    html = decodeEntities(await readFile(HOME_HTML, 'utf8'));
  } catch (error) {
    console.error(`Cannot read ${HOME_HTML}. Run "npm run build" first. (${error.message})`);
    process.exit(1);
  }

  const failures = [];
  const check = (ok, label) => {
    console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${label}`);
    if (!ok) failures.push(label);
  };

  for (const [label, text] of REQUIRED_TEXT) check(html.includes(text), label);
  for (const url of REQUIRED_LINKS) check(html.includes(`href="${url}"`), `Waypoint card links ${url}`);
  check(!html.includes(FORBIDDEN_LINK), 'no link to the Waypoint GitHub repo');

  // The link preview: LinkedIn showed an unrelated project screenshot when this was missing
  // or too small, so the page must name the 1200x630 image and ask for a large card.
  check(html.includes(`property="og:image" content="${SITE}${PREVIEW_IMAGE}"`), `og:image is ${PREVIEW_IMAGE}`);
  check(html.includes('property="og:image:width" content="1200"') && html.includes('property="og:image:height" content="630"'), 'og:image is 1200x630');
  check(html.includes('name="twitter:card" content="summary_large_image"'), 'large preview card');
  check(existsSync(path.join(process.cwd(), 'public', PREVIEW_IMAGE)), `public${PREVIEW_IMAGE} exists`);

  if (failures.length > 0) {
    console.error(`\nHome content check failed:\n- ${failures.join('\n- ')}`);
    process.exit(1);
  }
  console.log('\nHome content check passed.');
}

main();
