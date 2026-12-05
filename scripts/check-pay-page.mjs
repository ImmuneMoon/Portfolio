// Guard for /pay, the Paddle account's default payment link.
//
// What it checks:
//   1. resolvePaddleSetup (src/lib/paddle-config.ts) accepts a matching token and environment,
//      and refuses a missing token, a token from the other environment, a secret API key and
//      an unknown environment. A wrong pairing would break every checkout link.
//   2. The page's own code never calls Paddle.Checkout.open: Paddle.js opens the ?_ptxn=
//      checkout by itself, and a second open would show the overlay twice.
//   3. After `npm run build`, the built /pay page:
//      - loads Paddle.js v2 (it doesn't if NEXT_PUBLIC_PADDLE_CLIENT_TOKEN was missing or
//        wrong at build time, which would leave customers on a page with no checkout);
//      - shows the LLC line and the contact email, and tells search engines not to index it;
//      - links Waypoint VTT's and Pocket Tabs' Terms, Privacy and Refunds pages;
//      - includes no Firebase Analytics (the home page must, so this can't pass by accident).
//   4. The built home page's footer links the same six policy pages, since Paddle's website
//      approval needs the site to link them and the reviewer may only open the home page.
//
// Run: npm run build, then npm run check:pay   (exits 1 on any failure, logging each step)

import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { LLC_CONTACT_EMAIL, PADDLE_JS_URL, resolvePaddleSetup } from '../src/lib/paddle-config.ts';

const ROOT = process.cwd();
const PAY_SOURCE_DIR = path.join(ROOT, 'src', 'app', 'pay');
const BUILT_APP_DIR = path.join(ROOT, '.next', 'server', 'app');
const PAY_HTML = path.join(BUILT_APP_DIR, 'pay.html');
const HOME_HTML = path.join(BUILT_APP_DIR, 'index.html');
// Each route's list of client components, analytics included when its layout renders it.
const PAY_MANIFEST = path.join(BUILT_APP_DIR, 'pay', 'page_client-reference-manifest.js');
const HOME_MANIFEST = path.join(BUILT_APP_DIR, '(site)', 'page_client-reference-manifest.js');
const ANALYTICS_MODULE = 'firebase-analytics';
// Each product's policy pages, which the footer must link (the page sells nothing itself).
const POLICY_URLS = ['waypointvtt.com', 'pocket-tabs.com'].flatMap((host) =>
  ['terms', 'privacy', 'refunds'].map((page) => `https://${host}/${page}`),
);

const failures = [];
function check(ok, label) {
  console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${label}`);
  if (!ok) failures.push(label);
}

async function readBuilt(file) {
  try {
    return await readFile(file, 'utf8');
  } catch (error) {
    throw new Error(`Cannot read ${file}. Run "npm run build" first. (${error.message})`);
  }
}

function checkSetupRules() {
  console.log('Token and environment rules');
  const cases = [
    ['test_abc', 'sandbox', true, 'sandbox token with sandbox'],
    ['live_abc', 'production', true, 'live token with production'],
    ['live_abc', undefined, true, 'live token with no environment (defaults to production)'],
    [undefined, 'production', false, 'no token'],
    ['   ', 'sandbox', false, 'blank token'],
    ['test_abc', 'production', false, 'sandbox token with production'],
    ['live_abc', 'sandbox', false, 'live token with sandbox'],
    ['pdl_secret', 'production', false, 'secret API key'],
    ['live_abc', 'staging', false, 'unknown environment'],
  ];
  for (const [token, env, expected, label] of cases) {
    const result = resolvePaddleSetup(token, env);
    check(result.ok === expected, `${expected ? 'accepts' : 'refuses'} ${label}`);
  }
}

async function checkNoManualOpen() {
  console.log('Source');
  const files = (await readdir(PAY_SOURCE_DIR)).filter((f) => /\.(t|j)sx?$/.test(f));
  for (const file of files) {
    const text = await readFile(path.join(PAY_SOURCE_DIR, file), 'utf8');
    check(!/Checkout\s*\.\s*open\s*\(/.test(text), `${file} never calls Paddle.Checkout.open`);
  }
}

async function checkBuiltPage() {
  console.log('Built /pay page');
  const html = await readBuilt(PAY_HTML);
  check(html.includes(PADDLE_JS_URL), 'loads Paddle.js v2 (needs a valid NEXT_PUBLIC_PADDLE_CLIENT_TOKEN at build time)');
  check(html.includes('Fulllion Creative Works, LLC'), 'names Fulllion Creative Works, LLC');
  check(html.includes(`mailto:${LLC_CONTACT_EMAIL}`), `links the contact email ${LLC_CONTACT_EMAIL}`);
  check(/name="robots" content="noindex/.test(html), 'tells search engines not to index it');
  // Written out here, not imported, so a mistaken edit to PRODUCT_POLICIES is caught.
  for (const url of POLICY_URLS) check(html.includes(`href="${url}"`), `links ${url}`);

  const payManifest = await readBuilt(PAY_MANIFEST);
  const homeManifest = await readBuilt(HOME_MANIFEST);
  check(homeManifest.includes(ANALYTICS_MODULE), 'home page still has Firebase Analytics (so the next check means something)');
  check(!payManifest.includes(ANALYTICS_MODULE), '/pay has no Firebase Analytics');

  // Paddle's reviewer may open the home page rather than /pay, so its footer links them too.
  console.log('Built home page');
  const homeHtml = await readBuilt(HOME_HTML);
  for (const url of POLICY_URLS) check(homeHtml.includes(`href="${url}"`), `footer links ${url}`);
}

async function main() {
  checkSetupRules();
  await checkNoManualOpen();
  await checkBuiltPage();
  if (failures.length > 0) {
    console.error(`\nPay page check failed:\n- ${failures.join('\n- ')}`);
    process.exit(1);
  }
  console.log('\nPay page check passed.');
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
