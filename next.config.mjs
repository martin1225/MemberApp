import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

// Served from a subpath on GitHub Pages (https://<user>.github.io/<repo>/).
// Set NEXT_PUBLIC_BASE_PATH="" for root hosting (e.g. a custom domain) or local dev.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static HTML export — no Node server needed, so it can live on GitHub Pages.
  output: 'export',
  basePath: basePath || undefined,
  trailingSlash: true,
  reactStrictMode: true,
  images: {
    // Static export can't use the on-the-fly image optimizer.
    unoptimized: true,
    remotePatterns: [
      { protocol: 'https', hostname: '**.supabase.co' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
    ],
  },
};

export default withNextIntl(nextConfig);
