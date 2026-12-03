import type { Metadata } from 'next';
import { Header } from '@/components/portfolio/header';
import { Footer } from '@/components/portfolio/footer';
import {
  COPYRIGHT_AGENT,
  COPYRIGHT_AGENT_PHONE_HREF,
  COPYRIGHT_PAGE_PATH,
  DMCA_REGISTRATION_NUMBER,
} from '@/lib/copyright-agent';

/**
 * Copyright notices page: the designated DMCA agent's contact details, which
 * 17 U.S.C. section 512(c)(2) requires a provider to post where the public can reach them,
 * plus a short plain-language summary of what a takedown notice (section 512(c)(3)) and a
 * counter-notice (section 512(g)(3)) must contain. The summaries follow the statute's own
 * wording, shortened; they are not legal advice.
 */

export const metadata: Metadata = {
  title: 'Copyright notices',
  description: 'Designated DMCA agent for Fulllion Creative Works, LLC, and how to send a copyright notice or counter-notice.',
  // Override the layout's canonical '/', so search engines index this page as itself.
  alternates: { canonical: COPYRIGHT_PAGE_PATH },
};

/** What a takedown notice must include, following 17 U.S.C. section 512(c)(3)(A)(i)-(vi). */
const NOTICE_ELEMENTS = [
  'A physical or electronic signature of the copyright owner or of a person authorized to act for them.',
  'Identification of the copyrighted work you say is infringed (or, for several works, a representative list).',
  'Identification of the material you say is infringing, with enough information for us to find it, such as its URL.',
  'Your contact information: address, telephone number and, if you have one, email address.',
  'A statement that you believe in good faith that the use is not authorized by the copyright owner, its agent or the law.',
  'A statement that the information in your notice is accurate and, under penalty of perjury, that you are authorized to act for the copyright owner.',
];

/** What a counter-notice must include, following 17 U.S.C. section 512(g)(3)(A)-(D). */
const COUNTER_NOTICE_ELEMENTS = [
  'Your physical or electronic signature.',
  'Identification of the material that was removed or disabled, and where it appeared before it was removed.',
  'A statement under penalty of perjury that you believe in good faith the material was removed or disabled by mistake or misidentification.',
  'Your name, address and telephone number, and a statement that you consent to the jurisdiction of the federal district court for your address (or, outside the US, any judicial district where we may be found), and that you will accept service of process from the person who sent the original notice.',
];

/** One labelled line of the agent's contact block. */
function AgentDetail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[10rem_1fr]">
      <dt className="font-medium">{label}</dt>
      <dd className="text-muted-foreground">{children}</dd>
    </div>
  );
}

/** A numbered list of required elements, shared by the notice and counter-notice sections. */
function ElementList({ items }: { items: string[] }) {
  return (
    <ol className="list-decimal space-y-2 pl-6 text-muted-foreground">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ol>
  );
}

export default function CopyrightPage() {
  return (
    <div className="flex flex-col min-h-dvh bg-background">
      <Header />
      <main className="flex-1">
        <article className="container mx-auto max-w-3xl px-4 py-12 md:px-6 md:py-16 space-y-10">
          <header className="space-y-3">
            <h1 className="font-headline text-3xl font-bold tracking-tighter sm:text-5xl">Copyright notices</h1>
            <p className="text-muted-foreground">
              Fulllion Creative Works, LLC respects copyright. If you believe material on this site infringes your
              copyright, send a notice to our designated agent below under the Digital Millennium Copyright Act
              (17 U.S.C. section 512).
            </p>
          </header>

          <section aria-labelledby="agent-heading" className="space-y-4">
            <h2 id="agent-heading" className="font-headline text-2xl font-bold tracking-tight">Designated agent</h2>
            <dl className="space-y-3">
              <AgentDetail label="Designated agent">{COPYRIGHT_AGENT.name}</AgentDetail>
              <AgentDetail label="Address">{COPYRIGHT_AGENT.address}</AgentDetail>
              <AgentDetail label="Phone">
                <a className="underline underline-offset-4 hover:text-foreground" href={COPYRIGHT_AGENT_PHONE_HREF}>{COPYRIGHT_AGENT.phone}</a>
              </AgentDetail>
              <AgentDetail label="Email">
                <a className="underline underline-offset-4 hover:text-foreground" href={`mailto:${COPYRIGHT_AGENT.email}`}>{COPYRIGHT_AGENT.email}</a>
              </AgentDetail>
            </dl>
            <p className="text-sm text-muted-foreground">
              Registered with the US Copyright Office, designation {DMCA_REGISTRATION_NUMBER}.
            </p>
          </section>

          <section aria-labelledby="notice-heading" className="space-y-4">
            <h2 id="notice-heading" className="font-headline text-2xl font-bold tracking-tight">What a notice must include</h2>
            <p className="text-muted-foreground">Under section 512(c)(3), a notice needs all of the following in writing:</p>
            <ElementList items={NOTICE_ELEMENTS} />
          </section>

          <section aria-labelledby="counter-heading" className="space-y-4">
            <h2 id="counter-heading" className="font-headline text-2xl font-bold tracking-tight">Counter-notices</h2>
            <p className="text-muted-foreground">
              If material you posted was removed because of a notice and you believe that was a mistake, you can send our
              agent a counter-notice under section 512(g)(3). It needs:
            </p>
            <ElementList items={COUNTER_NOTICE_ELEMENTS} />
            <p className="text-muted-foreground">
              We forward the counter-notice to the person who sent the original notice. Unless they tell us they have
              filed a court action to stop the infringement, we restore the material 10 to 14 business days after we
              receive the counter-notice.
            </p>
          </section>

          <p className="text-sm text-muted-foreground">
            Under section 512(f), anyone who knowingly misrepresents that material is infringing, or that it was removed
            by mistake, may be liable for damages. This page is general information, not legal advice.
          </p>
        </article>
      </main>
      <Footer />
    </div>
  );
}
