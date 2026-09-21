import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import HomeHeroSearch from '@/components/HomeHeroSearch';
import MemberCard from '@/components/MemberCard';
import JsonLd from '@/components/JsonLd';
import { getCategories, getFeaturedMembers, getMembers } from '@/lib/queries';
import { localized, type Locale } from '@/types';
import { ORG_NAME_EN, ORG_NAME_ZH, SITE_URL } from '@/lib/site';

const FOUNDED_YEAR = 1949;

export default async function HomePage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  setRequestLocale(locale);
  const loc = locale as Locale;
  const t = await getTranslations('home');

  const [featured, categories, allMembers] = await Promise.all([
    getFeaturedMembers(),
    getCategories(),
    getMembers(),
  ]);

  const stats = [
    { value: `${allMembers.length}+`, label: t('statMembers') },
    { value: `${categories.length}`, label: t('statCategories') },
    { value: `${new Date().getFullYear() - FOUNDED_YEAR}`, label: t('statYears') },
  ];

  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: loc === 'zh' ? ORG_NAME_ZH : ORG_NAME_EN,
    alternateName: loc === 'zh' ? ORG_NAME_EN : ORG_NAME_ZH,
    url: `${SITE_URL}/${loc}`,
    logo: `${SITE_URL}/icons/icon-512.png`,
    areaServed: 'Kelantan, Malaysia',
  };

  return (
    <>
      <JsonLd data={orgJsonLd} />
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-500 to-brand-700 text-white">
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, white 1px, transparent 1px), radial-gradient(circle at 80% 60%, white 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
          aria-hidden
        />
        <div className="container-page relative py-16 text-center sm:py-24">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-100">
            {t('heroKicker')}
          </p>
          <h1 className="mx-auto mt-3 max-w-3xl text-3xl font-bold leading-tight sm:text-5xl">
            {t('heroTitle')}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-brand-50 sm:text-lg">
            {t('heroSubtitle')}
          </p>
          <HomeHeroSearch />

          <dl className="mx-auto mt-12 grid max-w-lg grid-cols-3 gap-4">
            {stats.map((s) => (
              <div key={s.label} className="rounded-2xl bg-white/10 px-3 py-4 backdrop-blur">
                <dt className="text-2xl font-bold sm:text-3xl">{s.value}</dt>
                <dd className="mt-1 text-xs text-brand-50">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Categories */}
      <section className="container-page py-14">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-stone-900">{t('categoriesTitle')}</h2>
            <p className="mt-1 text-sm text-stone-500">{t('categoriesSubtitle')}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/categories/${c.slug}`}
              className="card flex items-center gap-3 p-4 hover:border-brand-300"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-xl">
                {c.icon}
              </span>
              <span className="text-sm font-semibold text-stone-800">
                {localized(c, 'name', loc)}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured members */}
      <section className="container-page pb-16">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-stone-900">{t('featuredTitle')}</h2>
            <p className="mt-1 text-sm text-stone-500">{t('featuredSubtitle')}</p>
          </div>
          <Link href="/members" className="shrink-0 text-sm font-semibold text-brand-600 hover:underline">
            {t('viewAll')} →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((m) => (
            <MemberCard key={m.id} member={m} locale={loc} categories={categories} />
          ))}
        </div>
      </section>
    </>
  );
}
