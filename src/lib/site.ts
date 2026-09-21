/**
 * Canonical site URL, used for SEO (sitemap, robots, canonical + OG tags).
 * Set NEXT_PUBLIC_SITE_URL in production (e.g. https://kelantancocc.org).
 * Falls back to the Vercel deployment URL, then localhost in dev.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '') ||
  'http://localhost:3000'
).replace(/\/$/, '');

export const ORG_NAME_EN = 'Kelantan Chinese Chamber of Commerce';
export const ORG_NAME_ZH = '吉兰丹中华总商会';
