'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import MemberCard from './MemberCard';
import { localized, type Category, type Locale, type Member } from '@/types';

export default function MembersBrowser({
  members,
  categories,
  locale,
  initialCategory = '',
  initialQuery = '',
}: {
  members: Member[];
  categories: Category[];
  locale: Locale;
  initialCategory?: string;
  initialQuery?: string;
}) {
  const t = useTranslations('members');
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);

  // Seed from the URL (?q=&cat=) on mount — needed for static export, where the
  // server can't read searchParams (e.g. arriving from the home-page search).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    const cat = params.get('cat');
    if (q) setQuery(q);
    if (cat) setCategory(cat);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter((m) => {
      const inCat = !category || m.category_slugs.includes(category);
      if (!inCat) return false;
      if (!q) return true;
      const haystack = [
        m.company_name_zh,
        m.company_name_en,
        m.contact_person,
        m.description_zh,
        m.description_en,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [members, query, category]);

  const hasFilters = query || category;

  return (
    <div>
      {/* Controls */}
      <div className="sticky top-16 z-30 -mx-4 mb-6 bg-stone-50/95 px-4 py-4 backdrop-blur sm:mx-0 sm:rounded-2xl sm:px-4">
        <div className="relative">
          <svg
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
            width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
          >
            <circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="w-full rounded-full border border-stone-300 bg-white py-3 pl-11 pr-4 text-sm shadow-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
        </div>

        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setCategory('')}
            className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              category === '' ? 'bg-brand-500 text-white' : 'bg-white text-stone-600 ring-1 ring-stone-200 hover:ring-brand-300'
            }`}
          >
            {t('allCategories')}
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setCategory(c.slug === category ? '' : c.slug)}
              className={`flex items-center gap-1 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                category === c.slug ? 'bg-brand-500 text-white' : 'bg-white text-stone-600 ring-1 ring-stone-200 hover:ring-brand-300'
              }`}
            >
              <span aria-hidden>{c.icon}</span>
              {localized(c, 'name', locale)}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-stone-500">{t('resultsCount', { count: filtered.length })}</p>
        {hasFilters && (
          <button
            onClick={() => { setQuery(''); setCategory(''); }}
            className="text-sm font-medium text-brand-600 hover:underline"
          >
            {t('clearFilters')}
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white py-16 text-center text-stone-500">
          {t('noResults')}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((m) => (
            <MemberCard key={m.id} member={m} locale={locale} categories={categories} />
          ))}
        </div>
      )}
    </div>
  );
}
