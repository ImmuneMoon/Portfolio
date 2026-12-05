import type { Metadata } from 'next';
import Link from 'next/link';
import { COPYRIGHT_PAGE_PATH } from '@/lib/copyright-agent';
import { LLC_CONTACT_EMAIL, PAY_PAGE_PATH, PRODUCT_POLICIES } from '@/lib/paddle-config';
import { PaddleLoader } from './paddle-loader';

/**
 * The Paddle account's default payment link: one neutral page on the LLC's domain that
 * serves every product, so a Waypoint VTT customer updating a card isn't sent to the
 * Pocket Tabs site, or the other way round. Paddle's emails link here with ?_ptxn=<id>,
 * and Paddle.js (loaded by PaddleLoader) opens that checkout over the page.
 *
 * It sits outside the (site) route group on purpose, so it runs no analytics, and it
 * leaves out the portfolio header so the page stays about the payment.
 * scripts/check-pay-page.mjs guards both.
 */

export const metadata: Metadata = {
  title: 'Secure payment',
  description: 'Secure payment for Waypoint VTT and Pocket Tabs, handled by Paddle for Fulllion Creative Works, LLC.',
  alternates: { canonical: PAY_PAGE_PATH },
  // A page reached from billing emails; it has nothing for search results.
  robots: { index: false, follow: false },
};

export default function PayPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <main className="flex flex-1 items-center">
        <div className="container mx-auto max-w-xl space-y-4 px-4 py-16 md:px-6">
          <h1 className="font-headline text-3xl font-bold tracking-tighter sm:text-4xl">Secure payment</h1>
          <p className="text-muted-foreground">
            Fulllion Creative Works, LLC: secure payment for Waypoint VTT and Pocket Tabs, handled by our reseller Paddle.
          </p>
          <p className="text-muted-foreground">
            If no payment window opens, use the link in your email again, or contact us at{' '}
            <a className="underline underline-offset-4 hover:text-foreground" href={`mailto:${LLC_CONTACT_EMAIL}`}>
              {LLC_CONTACT_EMAIL}
            </a>
            .
          </p>
        </div>
      </main>
      <footer className="border-t py-6">
        <div className="container mx-auto max-w-xl space-y-2 px-4 text-sm text-muted-foreground md:px-6">
          {/* Each product's own policies: this page only opens their checkouts. */}
          {PRODUCT_POLICIES.map(({ product, links }) => (
            <p key={product}>
              {product}:{' '}
              {links.map((link, i) => (
                <span key={link.url}>
                  {i > 0 && ' · '}
                  <a className="underline underline-offset-4 hover:text-foreground" href={link.url}>{link.label}</a>
                </span>
              ))}
            </p>
          ))}
          <div className="flex flex-wrap gap-x-4 gap-y-1 pt-2">
            <span>© {new Date().getFullYear()} Fulllion Creative Works, LLC</span>
            <Link className="underline underline-offset-4 hover:text-foreground" href="/">Home</Link>
            <Link className="underline underline-offset-4 hover:text-foreground" href={COPYRIGHT_PAGE_PATH}>Copyright notices</Link>
          </div>
        </div>
      </footer>
      <PaddleLoader />
    </div>
  );
}
