import { getTranslations, setRequestLocale } from 'next-intl/server';
import MembersBrowser from '@/components/MembersBrowser';
import { getCategories, getMembers } from '@/lib/queries';
import type { Locale } from '@/types';

export default async function MembersPage({
  params: { locale },
  searchParams,
}: {
  params: { locale: string };
  searchParams: { q?: string; cat?: string };
}) {
  setRequestLocale(locale);
  const loc = locale as Locale;
  const t = await getTranslations('members');

  const [members, categories] = await Promise.all([getMembers(), getCategories()]);

  return (
    <div className="container-page py-10">
      <header className="mb-2">
        <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">{t('title')}</h1>
        <p className="mt-1 text-sm text-stone-500">{t('subtitle')}</p>
      </header>
      <MembersBrowser
        members={members}
        categories={categories}
        locale={loc}
        initialQuery={searchParams.q ?? ''}
        initialCategory={searchParams.cat ?? ''}
      />
    </div>
  );
}
