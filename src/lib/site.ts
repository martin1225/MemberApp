/**
 * Canonical site URL, used for SEO (sitemap, robots, canonical + OG tags).
 * Set NEXT_PUBLIC_SITE_URL in production. On GitHub Pages this is provided by
 * the deploy workflow. Falls back to localhost in dev.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '') ||
  'http://localhost:3000'
).replace(/\/$/, '');

// Brand
export const BRAND_NAME = 'Set Kito';
export const ORG_NAME_EN = 'Set Kito — Kelantan Business Directory';
export const ORG_NAME_ZH = 'Set Kito 吉兰丹商家指南';

// Default map centre (Kota Bharu, Kelantan) for geolocation fallbacks.
export const DEFAULT_CENTER = { lat: 6.1248, lng: 102.2376 };
