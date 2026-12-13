// Guard for pay.fulllioncreativeworks.com (pay-site/public).
//
// What it checks, and why:
//   1. The payment view's logic (pay-view.test.mjs) passes.
//   2. index.html carries what Paddle needs: Paddle.js and Paddle.Initialize in the plain
//      HTML (Retain), the LLC's address with "STE", Paddle's merchant-of-record notice, a
//      contact email, both products by name and each product's Terms, Privacy and Refunds.
//   3. Nothing breaks Retain's rules or the studio's: no redirect of any kind, no mention of
//      Nucleus (Pocket Tabs is not a Nucleus product), and the payment view hides the store.
//      No portfolio, freelance or services wording and no links into the portfolio, since
//      Paddle refused the root domain as a personal / IT-services site.
//      No "on sale soon" either: both products' plans are on sale (Waypoint's since
//      2026-12-10), and a page that says otherwise turns buyers away.
//   4. Each price on the page still matches the product's live pricing page, and every
//      policy link answers 200. (Needs the internet.)
//   5. The reopen button and back link exist, and the page opens a checkout only in
//      pay.js's reopenCheckout, with the same transaction ID, from that button.
//   6. With --release: the live client-side token is filled in. Run this before deploying.
//
// Run: node pay-site/check-pay-site.mjs [--release]   (exits 1 on any failure, logging each step)

import { readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE_DIR = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(SITE_DIR, 'public');
const RELEASE = process.argv.includes('--release');

/** Lines that must appear character for character. */
const REQUIRED = [
  ['Paddle.js v2 in the plain HTML', '<script src="https://cdn.paddle.com/paddle/v2/paddle.js"></script>'],
  ['Paddle.Initialize inline', 'Paddle.Initialize({ token: PADDLE_CLIENT_TOKEN'],
  ['LLC address with STE', 'Fulllion Creative Works, LLC, 136 W Dares Beach Rd STE 206, Prince Frederick, MD 20678'],
  [
    'Paddle merchant-of-record notice',
    'Our order process is conducted by our online reseller Paddle.com. Paddle.com is the Merchant of Record for all our orders. Paddle provides all customer service inquiries and handles returns.',
  ],
  ['contact email', 'mailto:fulllion@fulllioncreativeworks.com'],
  [
    "the studio's tax line",
    "Depending on where you live, tax is either included in the price or added at checkout. You'll see the exact total before you pay.",
  ],
  ['Pocket Tabs™ by name', 'Pocket Tabs™'],
  ['Waypoint VTT™ by name', 'Waypoint VTT™'],
];

/** Each product's policy pages, written out so a wrong edit to the page is caught. */
const POLICY_URLS = ['https://pocket-tabs.com', 'https://waypointvtt.com'].flatMap((site) =>
  ['terms', 'privacy', 'refunds'].map((page) => `${site}/${page}`),
);

/** Things the page must never contain. */
const FORBIDDEN = [
  ['no mention of Nucleus', /nucleus/i],
  ['no meta refresh', /http-equiv\s*=\s*["']?refresh/i],
  ['no script redirect', /location\s*\.\s*(replace|assign)\s*\(|location(\.href)?\s*=[^=]/],
  ['no PMB in the address', /\bPMB\b/],
  // Paddle refused the root domain as a personal / IT-services site (2026-12-05). This page
  // must read only as a seller of two software products.
  ['no portfolio or freelance wording', /portfolio|freelanc|hire me|web develop|website (design|development)|services I offer/i],
  ['no "on sale soon" wording (both products are on sale)', /on sale soon|coming soon|not (yet )?on sale|aren.t open yet/i],
  ['no links back into the portfolio', /href="https?:\/\/(www\.)?fulllioncreativeworks\.com/i],
];

const failures = [];
function check(ok, label) {
  console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${label}`);
  if (!ok) failures.push(label);
}

/** Visible text of a fetched page, with tags removed and spaces collapsed. */
function pageText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|\s+/g, ' ');
}

function runLogicTests() {
  console.log('Payment view logic');
  const result = spawnSync(process.execPath, ['--test', path.join(SITE_DIR, 'pay-view.test.mjs')], { encoding: 'utf8' });
  check(result.status === 0, 'pay-view.test.mjs passes');
  if (result.status !== 0) console.log(result.stdout + result.stderr);
}

async function checkPageText(html, css, js) {
  console.log('Required content');
  for (const [label, text] of REQUIRED) check(html.includes(text), label);
  for (const url of POLICY_URLS) check(html.includes(`href="${url}"`), `links ${url}`);

  console.log('Rules');
  for (const [label, pattern] of FORBIDDEN) check(!pattern.test(html) && !pattern.test(js), label);
  check(css.includes(':root[data-view="payment"] .store-view { display: none; }'), 'payment view hides the store');
  check(/_ptxn/.test(html) && /dataset\.view = 'payment'/.test(html), 'payment links switch to the payment view before paint');

  console.log('Client-side token');
  const token = html.match(/var PADDLE_CLIENT_TOKEN = '([^']*)'/)?.[1] ?? '';
  check(!token.startsWith('pdl_'), 'not a secret API key');
  const filled = token.startsWith('live_') && !token.includes('REPLACE');
  if (RELEASE) check(filled, 'live client-side token filled in (--release)');
  else console.log(`  ${filled ? 'ok  ' : 'note'} live client-side token ${filled ? 'filled in' : 'not filled in yet (needed before release)'}`);
}

async function checkLiveSites(html) {
  console.log('Prices against the live pricing pages');
  const articles = [...html.matchAll(/<article[^>]*data-pricing-url="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)];
  check(articles.length === 2, 'two products listed');
  for (const [, url, body] of articles) {
    let live = '';
    try {
      const raw = await (await fetch(url)).text();
      // Visible text, plus the page's script data: a price behind a Monthly/Yearly toggle
      // (waypointvtt.com's yearly prices) is only in that data, where "$" is written "$$".
      live = `${pageText(raw)} ${raw.replace(/\$\$/g, '$')}`;
    } catch (error) {
      check(false, `can fetch ${url} (${error.message})`);
      continue;
    }
    for (const [, price] of body.matchAll(/data-price="([^"]+)"/g)) {
      check(live.includes(price), `${url} still says "${price}"`);
    }
  }

  console.log('Policy links answer');
  for (const url of POLICY_URLS) {
    let status = 0;
    try {
      status = (await fetch(url, { redirect: 'follow' })).status;
    } catch {
      status = 0;
    }
    check(status === 200, `${url} → ${status || 'no answer'}`);
  }
}

/**
 * After a customer closes an unpaid checkout, the page offers "Reopen the payment window"
 * and a link back to their product. Paddle.js opens the ?_ptxn= checkout by itself, so the
 * page may open a checkout in exactly one place: pay.js's reopenCheckout, with the same
 * transaction ID, from the reopen button. A second call anywhere would open it twice.
 */
function checkReopen(html, payJs, viewJs) {
  console.log('Reopen and back');
  const opens = (text) => (text.match(/Checkout\s*\.\s*open\s*\(/g) ?? []).length;
  check(opens(html) === 0 && opens(viewJs) === 0, 'index.html and pay-view.js never open a checkout');
  check(opens(payJs) === 1, 'pay.js opens a checkout in exactly one place');
  check(/function reopenCheckout\(transactionId\)[\s\S]*?Checkout\.open\(\{ transactionId \}\)/.test(payJs), 'that place reopens the same transaction ID');
  check(/getElementById\('reopen-checkout'\)\?\.addEventListener\('click', \(\) => reopenCheckout\(transactionId\)\)/.test(payJs), 'only the reopen button calls it');
  check(/<button type="button" id="reopen-checkout"[^>]*hidden>Reopen the payment window<\/button>/.test(html), 'reopen button, hidden until needed');
  check(/<a id="back-to-product"[^>]*hidden>Back to <span class="product-name"><\/span><\/a>/.test(html), 'back link, hidden until needed');
  for (const [key, site] of [['pocket-tabs', 'https://pocket-tabs.com/'], ['waypoint-vtt', 'https://waypointvtt.com/']]) {
    check(new RegExp(`data-product="${key}"[^>]*data-site="${site}"`).test(html), `${key} goes back to ${site}`);
  }
}

async function main() {
  const [html, css, js, viewJs] = await Promise.all(
    ['index.html', 'styles.css', 'pay.js', 'pay-view.js'].map((f) => readFile(path.join(PUBLIC_DIR, f), 'utf8')),
  );
  runLogicTests();
  await checkPageText(html, css, js + viewJs);
  checkReopen(html, js, viewJs);
  await checkLiveSites(html);
  if (failures.length > 0) {
    console.error(`\nPay site check failed:\n- ${failures.join('\n- ')}`);
    process.exit(1);
  }
  console.log('\nPay site check passed.');
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
