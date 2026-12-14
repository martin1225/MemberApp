'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import MemberCard from './MemberCard';
import { localized, type Category, type Locale, type Member } from '@/types';
import { guessCategory, categoryForGuess } from '@/lib/smart-search';
import { distanceKm, formatDistance, getCurrentPosition } from '@/lib/geo';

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
  const ts = useTranslations('search');
  const tn = useTranslations('nearme');
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [origin, setOrigin] = useState<{ lat: number; lng: number } | null>(null);
  const [geoState, setGeoState] = useState<'idle' | 'locating' | 'on' | 'error'>('idle');

  // Seed from the URL (?q=&cat=) on mount — needed for static export, where the
  // server can't read searchParams (e.g. arriving from the home-page search).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    const cat = params.get('cat');
    if (q) setQuery(q);
    if (cat) setCategory(cat);
  }, []);

  // Offline "AI guess": infer a likely category from the query.
  const guess = useMemo(() => {
    if (!query.trim()) return null;
    return guessCategory(query, locale);
  }, [query, locale]);
  const guessCat = guess ? categoryForGuess(guess, categories) : undefined;

  // Build the result list. Exact text + category matches come first; but if the
  // query has no exact matches, fall back to the AI-guessed category so the user
  // still sees related businesses (e.g. "hammer" -> Hardware shops) instead of an
  // empty list.
  const { results, mode } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const inCategory = (m: Member) => !category || m.category_slugs.includes(category);
    const matchesText = (m: Member) => {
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
    };

    const exact = members.filter((m) => inCategory(m) && matchesText(m));

    let list = exact;
    let resultMode: 'exact' | 'related' | 'all' = q ? 'exact' : 'all';

    // No literal matches but we inferred a category → show that category's
    // businesses (still respecting an explicitly chosen category filter).
    if (q && exact.length === 0 && guessCat) {
      const related = members.filter(
        (m) => inCategory(m) && m.category_slugs.includes(guessCat.slug),
      );
      if (related.length > 0) {
        list = related;
        resultMode = 'related';
      }
    }

    // Attach distance + optionally sort nearest-first.
    const withDist = list.map((m) => ({
      member: m,
      dist:
        origin && m.latitude != null && m.longitude != null
          ? distanceKm(origin, { lat: m.latitude, lng: m.longitude })
          : null,
    }));
    if (origin) {
      withDist.sort((a, b) => {
        if (a.dist == null) return 1;
        if (b.dist == null) return -1;
        return a.dist - b.dist;
      });
    }
    return { results: withDist, mode: resultMode };
  }, [members, query, category, origin, guessCat]);

  const filtered = results;

  const requestLocation = async () => {
    setGeoState('locating');
    try {
      const pos = await getCurrentPosition();
      setOrigin(pos);
      setGeoState('on');
    } catch {
      setGeoState('error');
    }
  };

  const hasFilters = query || category || origin;

  return (
    <div>
      {/* Controls */}
      <div className="sticky top-16 z-30 -mx-4 mb-6 bg-stone-50/95 px-4 py-4 backdrop-blur sm:mx-0 sm:rounded-2xl sm:px-4">
        <div className="flex gap-2">
          <div className="relative flex-1">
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
          <button
            onClick={requestLocation}
            aria-pressed={geoState === 'on'}
            className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition ${
              geoState === 'on'
                ? 'bg-brand-500 text-white'
                : 'bg-white text-stone-700 ring-1 ring-stone-300 hover:ring-brand-400'
            }`}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" /><circle cx="12" cy="10" r="3" />
            </svg>
            <span className="hidden sm:inline">
              {geoState === 'locating' ? t('locating') : t('nearMe')}
            </span>
          </button>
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

        {geoState === 'error' && (
          <p className="mt-2 text-xs text-brand-600">{t('locationDenied')}</p>
        )}
      </div>

      {/* AI guess — informational when we auto-fell back to related results */}
      {guess && guessCat && mode === 'related' && (
        <div className="mb-4 flex items-center gap-3 rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-lg" aria-hidden>
            {guessCat.icon}
          </span>
          <span className="min-w-0 flex-1">
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-500 px-2 py-0.5 text-[11px] font-semibold text-white">
              ✨ {ts('aiLabel')}
            </span>
            <span className="mt-1 block text-sm text-stone-700">
              {ts('relatedText', { query: query.trim(), guess: guess.label })}
            </span>
          </span>
        </div>
      )}

      {/* AI guess — offer to broaden when there ARE exact matches in another trade */}
      {guess && guessCat && mode === 'exact' && guessCat.slug !== category && (
        <button
          onClick={() => { setQuery(''); setCategory(guessCat.slug); }}
          className="mb-4 flex w-full items-center gap-3 rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3 text-left transition hover:bg-brand-100"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-lg" aria-hidden>
            {guessCat.icon}
          </span>
          <span className="min-w-0 flex-1">
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-500 px-2 py-0.5 text-[11px] font-semibold text-white">
              ✨ {ts('aiLabel')}
            </span>
            <span className="mt-1 block text-sm text-stone-700">
              {ts('aiGuessText', { guess: `“${guess.label}”` })}
            </span>
          </span>
          <span className="shrink-0 text-sm font-semibold text-brand-600">
            {ts('aiGuessAction')} →
          </span>
        </button>
      )}

      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-stone-500">
          {t('resultsCount', { count: filtered.length })}
          {origin && <span className="ml-2 text-brand-600">· {t('sortedByDistance')}</span>}
        </p>
        {hasFilters && (
          <button
            onClick={() => { setQuery(''); setCategory(''); setOrigin(null); setGeoState('idle'); }}
            className="text-sm font-medium text-brand-600 hover:underline"
          >
            {t('clearFilters')}
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white py-12 text-center">
          <p className="text-stone-500">{t('noResults')}</p>
          <Link href="/submit" className="btn-primary mt-4 inline-flex">
            {t('addMissing')}
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map(({ member, dist }) => (
            <MemberCard
              key={member.id}
              member={member}
              locale={locale}
              categories={categories}
              distanceLabel={
                dist != null
                  ? formatDistance(dist, {
                      m: (m) => tn('distanceM', { m }),
                      km: (km) => tn('distanceKm', { km }),
                    })
                  : null
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
