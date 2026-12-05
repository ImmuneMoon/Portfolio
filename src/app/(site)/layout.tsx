import { FirebaseAnalytics } from "@/components/firebase-analytics";

/**
 * Layout for the portfolio's own pages (the home page and /copyright). It adds Firebase
 * Analytics, which the root layout leaves out so that /pay, the payment page that sits
 * outside this group, runs no analytics. The group's folder name, (site), is not part of
 * any URL.
 */
export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      {children}
      <FirebaseAnalytics />
    </>
  );
}
