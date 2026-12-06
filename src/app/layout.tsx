import type { Metadata } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from "@/components/portfolio/theme-provider";
import { SpotlightTracker } from "@/components/portfolio/spotlight-tracker";
import { ExternalLinkGuard } from "@/components/portfolio/external-link-guard";
import { InputMode } from "@/components/portfolio/input-mode";
import { FirebaseAnalytics } from "@/components/firebase-analytics";

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

const siteUrl = 'https://fulllioncreativeworks.com';
const siteTitle = 'Fulllion Creative Works Portfolio';
const siteDescription =
  'Portfolio of Fulllion, a creative developer and designer building desktop apps, web apps, browser extensions, and tabletop RPG tools with Next.js, React, Electron, Python, and Firebase.';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteTitle,
    template: '%s | Fulllion Creative Works',
  },
  description: siteDescription,
  keywords: ['Fulllion', 'portfolio', 'web developer', 'Next.js', 'React', 'Electron', 'Python', 'Firebase', 'tabletop RPG tools'],
  authors: [{ name: 'Fulllion', url: siteUrl }],
  creator: 'Fulllion',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: siteUrl,
    siteName: siteTitle,
    title: siteTitle,
    description: siteDescription,
    // Link preview for LinkedIn, Slack, Discord and others, built by scripts/make-og-image.mjs.
    // 1200x630 is the size they show as a large card.
    images: [
      {
        url: '/images/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Fulllion Creative Works: web and desktop apps, browser extensions, and technical guides.',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: siteTitle,
    description: siteDescription,
    images: ['/images/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`scroll-smooth! ${inter.variable} ${spaceGrotesk.variable}`} suppressHydrationWarning>
      <body className="font-body antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
        </ThemeProvider>
        <FirebaseAnalytics />
        <SpotlightTracker />
        <ExternalLinkGuard />
        <InputMode />
      </body>
    </html>
  );
}
