import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  // Chinese first (default), then English.
  locales: ['zh', 'en'],
  defaultLocale: 'zh',
});

export type Locale = (typeof routing.locales)[number];
