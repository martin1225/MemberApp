import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import MemberCard from '@/components/MemberCard';
import { getCategories, getCategoryBySlug, getMembersByCategory } from '@/lib/queries';
import { localized, type Locale } from '@/types';

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params: { locale, slug },
}: {
  params: { locale: string; slug: string };
}): Promise<Metadata> {
  const category = await getCategoryBySlug(slug);
  if (!category) return {};
  return { title: localized(category, 'name', locale as Locale) };
}

export default async function CategoryPage({
  params: { locale, slug },
}: {
  params: { locale: string; slug: string };
}) {
  setRequestLocale(locale);
  const loc = locale as Locale;
  const t = await getTranslations('category');
  const tm = await getTranslations('members');

  const [category, members, categories] = await Promise.all([
    getCategoryBySlug(slug),
    getMembersByCategory(slug),
    getCategories(),
  ]);
  if (!category) notFound();

  const name = localized(category, 'name', loc);

  return (
    <div className="container-page py-10">
      <Link href="/members" className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-stone-500 hover:text-brand-600">
        ← {tm('title')}
      </Link>
      <header className="mb-8 flex items-center gap-4">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-3xl">
          {category.icon}
        </span>
        <div>
          <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">
            {t('membersIn', { name })}
          </h1>
          <p className="mt-1 text-sm text-stone-500">{tm('resultsCount', { count: members.length })}</p>
        </div>
      </header>

      {members.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white py-16 text-center text-stone-500">
          {tm('noResults')}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((m) => (
            <MemberCard key={m.id} member={m} locale={loc} categories={categories} />
          ))}
        </div>
      )}
    </div>
  );
}
