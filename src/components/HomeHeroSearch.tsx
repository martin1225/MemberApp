'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';

export default function HomeHeroSearch() {
  const t = useTranslations('home');
  const router = useRouter();
  const [q, setQ] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = q.trim();
    router.push(query ? `/members?q=${encodeURIComponent(query)}` : '/members');
  };

  return (
    <form onSubmit={submit} className="mx-auto mt-8 flex max-w-xl gap-2">
      <div className="relative flex-1">
        <svg
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
          width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
        >
          <circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" strokeLinecap="round" />
        </svg>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t('searchPlaceholder')}
          className="w-full rounded-full border border-stone-300 bg-white py-3.5 pl-11 pr-4 text-sm shadow-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
        />
      </div>
      <button type="submit" className="btn-primary shrink-0 px-6 py-3.5">
        {t('browseMembers')}
      </button>
    </form>
  );
}
