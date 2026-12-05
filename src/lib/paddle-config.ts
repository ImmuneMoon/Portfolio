/**
 * Settings for the /pay page, which is the Paddle account's "default payment link": the
 * page Paddle's card-update and failed-payment emails send customers to, for every product
 * (Waypoint VTT and Pocket Tabs). It loads Paddle.js, and Paddle.js opens the checkout
 * named by the link's ?_ptxn= parameter by itself.
 *
 * The client-side token and its environment come from build-time variables:
 *   NEXT_PUBLIC_PADDLE_CLIENT_TOKEN   a client-side token made in Paddle (Developer tools >
 *                                     Authentication). Sandbox tokens start "test_", live
 *                                     ones "live_". Client-side tokens are meant to be public.
 *   NEXT_PUBLIC_PADDLE_ENVIRONMENT    "sandbox" or "production" (the default).
 * Sandbox values go in .env.local for local testing; live values go in apphosting.yaml.
 * Fulllion makes the tokens in Paddle. Never commit an API key here: those start
 * "pdl_" and are secret.
 *
 * Kept free of React and Next imports so scripts/check-pay-page.mjs can load it directly.
 */

/** Paddle.js v2, the script the default payment link's page must include. */
export const PADDLE_JS_URL = 'https://cdn.paddle.com/paddle/v2/paddle.js';

/** Path of the payment page. */
export const PAY_PAGE_PATH = '/pay';

/** Where customers write when the payment window doesn't open. */
export const LLC_CONTACT_EMAIL = 'fulllion@fulllioncreativeworks.com';

/**
 * The products /pay takes payment for, with their own policy pages. The page sells nothing
 * itself, so it links each product's Terms, Privacy and Refunds instead of LLC-level pages.
 * All six URLs were checked live on 2026-12-04.
 */
export const PRODUCT_POLICIES = [
  {
    product: 'Waypoint VTT',
    links: [
      { label: 'Terms', url: 'https://waypointvtt.com/terms' },
      { label: 'Privacy', url: 'https://waypointvtt.com/privacy' },
      { label: 'Refunds', url: 'https://waypointvtt.com/refunds' },
    ],
  },
  {
    product: 'Pocket Tabs',
    links: [
      { label: 'Terms', url: 'https://pocket-tabs.com/terms' },
      { label: 'Privacy', url: 'https://pocket-tabs.com/privacy' },
      { label: 'Refunds', url: 'https://pocket-tabs.com/refunds' },
    ],
  },
] as const;

export type PaddleEnvironment = 'sandbox' | 'production';

export type PaddleSetup =
  | { ok: true; token: string; environment: PaddleEnvironment }
  | { ok: false; reason: string };

/** The prefix Paddle gives client-side tokens in each environment. */
const TOKEN_PREFIX: Record<PaddleEnvironment, string> = {
  sandbox: 'test_',
  production: 'live_',
};

/**
 * Checks the configured token and environment before Paddle.js is started. A sandbox token
 * with the live environment (or the other way round) would load Paddle.js against the
 * wrong account, and every checkout link would fail, so a mismatch is refused here instead.
 */
export function resolvePaddleSetup(token: string | undefined, environment: string | undefined): PaddleSetup {
  const env = (environment ?? '').trim() || 'production';
  if (env !== 'sandbox' && env !== 'production') {
    return { ok: false, reason: `NEXT_PUBLIC_PADDLE_ENVIRONMENT is "${env}"; use "sandbox" or "production".` };
  }
  const value = (token ?? '').trim();
  if (!value) {
    return { ok: false, reason: 'NEXT_PUBLIC_PADDLE_CLIENT_TOKEN is not set.' };
  }
  if (value.startsWith('pdl_')) {
    return { ok: false, reason: 'That is a secret API key, not a client-side token. Remove it and rotate it in Paddle.' };
  }
  if (!value.startsWith(TOKEN_PREFIX[env])) {
    return { ok: false, reason: `A ${env} client-side token starts "${TOKEN_PREFIX[env]}"; this one doesn't.` };
  }
  return { ok: true, token: value, environment: env };
}
