// Guard for the Copyright notices page (17 U.S.C. section 512(c)(2)).
//
// What it checks, after `npm run build`: the built /copyright page shows the designated
// agent's four details character for character as filed with the US Copyright Office
// (registration DMCA-1088329), and the built home page's footer links to /copyright.
//
// Why the expected values are written out here instead of imported from
// src/lib/copyright-agent.ts: this is the independent record of the filing. If someone
// edits the source module by mistake, the two disagree and this check fails.
//
// Run: npm run check:copyright   (exits 1 on any failure, logging each step)

import { readFile } from 'node:fs/promises';
import path from 'node:path';

/** The four lines as filed with the Copyright Office, with the agent named by the handle "Fulllion". */
const FILED_AGENT_LINES = [
  'Fulllion, Fulllion Creative Works, LLC',
  '136 W Dares Beach Rd STE 206, Prince Frederick, MD 20678',
  '667-321-6691',
  'fulllion@fulllioncreativeworks.com',
];

/** Where Next.js writes the prerendered HTML of each static route. */
const BUILT_APP_DIR = path.join(process.cwd(), '.next', 'server', 'app');
const COPYRIGHT_HTML = path.join(BUILT_APP_DIR, 'copyright.html');
const HOME_HTML = path.join(BUILT_APP_DIR, 'index.html');

/** The footer link the home page must carry. */
const FOOTER_LINK = 'href="/copyright"';

/** Reads a built page, failing with a clear message if the build has not produced it. */
async function readBuiltPage(file) {
  console.log(`Reading ${path.relative(process.cwd(), file)}`);
  try {
    return await readFile(file, 'utf8');
  } catch (error) {
    throw new Error(`Cannot read ${file}. Run "npm run build" first. (${error.message})`);
  }
}

async function main() {
  const failures = [];

  const copyrightHtml = await readBuiltPage(COPYRIGHT_HTML);
  for (const line of FILED_AGENT_LINES) {
    const found = copyrightHtml.includes(line);
    console.log(`  ${found ? 'ok  ' : 'FAIL'} agent line: ${line}`);
    if (!found) failures.push(`/copyright is missing the filed line "${line}"`);
  }

  const homeHtml = await readBuiltPage(HOME_HTML);
  const linked = homeHtml.includes(FOOTER_LINK);
  console.log(`  ${linked ? 'ok  ' : 'FAIL'} home page footer links to /copyright`);
  if (!linked) failures.push('the home page footer has no link to /copyright');

  if (failures.length > 0) {
    console.error(`\nCopyright page check failed:\n- ${failures.join('\n- ')}`);
    process.exit(1);
  }
  console.log('\nCopyright page check passed.');
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
