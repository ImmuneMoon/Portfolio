'use client';

import Script from 'next/script';
import { PADDLE_JS_URL, resolvePaddleSetup } from '@/lib/paddle-config';

/** The parts of Paddle.js v2 this page calls. */
type PaddleGlobal = {
  Environment: { set: (environment: 'sandbox') => void };
  Initialize: (options: { token: string }) => void;
};

declare global {
  interface Window {
    Paddle?: PaddleGlobal;
  }
}

/**
 * Loads Paddle.js and starts it with the configured client-side token. That's all it
 * does: when the URL carries ?_ptxn=, Paddle.js opens the overlay checkout for that
 * transaction by itself, so this never calls Paddle.Checkout.open.
 *
 * The NEXT_PUBLIC_ variables are written out in full so Next.js inlines them at build time.
 */
export function PaddleLoader() {
  const setup = resolvePaddleSetup(
    process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN,
    process.env.NEXT_PUBLIC_PADDLE_ENVIRONMENT,
  );
  if (!setup.ok) {
    // Fail closed: without a valid token Paddle.js can't open a checkout, so don't load it.
    if (typeof window !== 'undefined') console.error(`Paddle is not set up: ${setup.reason}`);
    return null;
  }

  return (
    <Script
      src={PADDLE_JS_URL}
      strategy="afterInteractive"
      onReady={() => {
        const paddle = window.Paddle;
        if (!paddle) return;
        if (setup.environment === 'sandbox') paddle.Environment.set('sandbox');
        paddle.Initialize({ token: setup.token });
      }}
    />
  );
}
