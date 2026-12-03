/**
 * The designated DMCA agent for Fulllion Creative Works, LLC, as filed with the
 * US Copyright Office (registration DMCA-1088329, filed 2026-12-03, amended to name the
 * agent "Fulllion"). The agent goes by the handle, never a real name: Fulllion keeps
 * his name off every site.
 *
 * Why this lives in one module: 17 U.S.C. section 512(c)(2) requires the site to show the
 * same details the Copyright Office directory holds. Keeping them in one place means the
 * page reads them from here and nothing else copies them. If the filing changes, change
 * these values and the filing together, then update scripts/check-copyright-page.mjs.
 *
 * Rule: the address is the LLC's business suite, never a home address.
 */

/** Registration number the Copyright Office gave the agent designation. */
export const DMCA_REGISTRATION_NUMBER = 'DMCA-1088329';

/** The four contact lines, in the order section 512(c)(2)(A) lists them. */
export const COPYRIGHT_AGENT = {
  name: 'Fulllion, Fulllion Creative Works, LLC',
  address: '136 W Dares Beach Rd STE 206, Prince Frederick, MD 20678',
  phone: '667-321-6691',
  email: 'fulllion@fulllioncreativeworks.com',
} as const;

/** The phone number in the dialable form a tel: link needs (US country code, digits only). */
export const COPYRIGHT_AGENT_PHONE_HREF = `tel:+1${COPYRIGHT_AGENT.phone.replace(/\D/g, '')}`;

/** Path of the page that shows the agent; the footer links here. */
export const COPYRIGHT_PAGE_PATH = '/copyright';
