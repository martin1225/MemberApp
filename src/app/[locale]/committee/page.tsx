import { getTranslations, setRequestLocale } from 'next-intl/server';
import MemberAvatar from '@/components/MemberAvatar';
import { committeeMembers, localizedCommittee } from '@/lib/committee';
import type { Locale } from '@/types';

export default async function CommitteePage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  setRequestLocale(locale);
  const loc = locale as Locale;
  const t = await getTranslations('committee');

  const sorted = [...committeeMembers].sort((a, b) => a.rank - b.rank);

  return (
    <div className="container-page py-12">
      <header className="mb-10 max-w-2xl">
        <h1 className="text-3xl font-bold text-stone-900">{t('title')}</h1>
        <p className="mt-2 leading-relaxed text-stone-600">{t('subtitle')}</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sorted.map((c) => {
          const name = localizedCommittee(c, 'name', loc);
          const role = localizedCommittee(c, 'role', loc);
          const company = localizedCommittee(c, 'company', loc);
          const isLeader = c.rank <= 2;
          return (
            <div
              key={c.id}
              className={`card flex items-center gap-4 p-5 ${
                isLeader ? 'ring-1 ring-brand-200' : ''
              }`}
            >
              <MemberAvatar name={name} size={60} rounded="rounded-full" />
              <div className="min-w-0">
                <span className="inline-block rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                  {role}
                </span>
                <h2 className="mt-1.5 truncate text-base font-semibold text-stone-900">{name}</h2>
                <p className="truncate text-sm text-stone-500">{company}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
