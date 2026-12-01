import { getTranslations, setRequestLocale } from 'next-intl/server';
import MembersBrowser from '@/components/MembersBrowser';
import { getCategories, getMembers } from '@/lib/queries';
import type { Locale } from '@/types';

export default async function MembersPage({
  params: { locale },
}: {
  params: { locale: string };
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
      {/* Initial query/category are read from the URL on the client (static export
          can't read searchParams at build time). */}
      <MembersBrowser members={members} categories={categories} locale={loc} />
    </div>
  );
}
