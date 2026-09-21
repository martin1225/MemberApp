import type { MetadataRoute } from 'next';
import { routing } from '@/i18n/routing';
import { getAllMemberSlugs, getCategories } from '@/lib/queries';
import { SITE_URL } from '@/lib/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [slugs, categories] = await Promise.all([
    getAllMemberSlugs(),
    getCategories(),
  ]);

  const staticPaths = ['', '/members', '/about', '/committee'];
  const memberPaths = slugs.map((s) => `/members/${s}`);
  const categoryPaths = categories.map((c) => `/categories/${c.slug}`);
  const allPaths = [...staticPaths, ...memberPaths, ...categoryPaths];

  const entries: MetadataRoute.Sitemap = [];
  for (const path of allPaths) {
    // One entry per locale, with hreflang alternates.
    const languages: Record<string, string> = {};
    for (const locale of routing.locales) {
      languages[locale] = `${SITE_URL}/${locale}${path}`;
    }
    for (const locale of routing.locales) {
      entries.push({
        url: `${SITE_URL}/${locale}${path}`,
        lastModified: new Date(),
        changeFrequency: path === '' ? 'weekly' : 'monthly',
        priority: path === '' ? 1 : path.startsWith('/members/') ? 0.8 : 0.6,
        alternates: { languages },
      });
    }
  }
  return entries;
}
