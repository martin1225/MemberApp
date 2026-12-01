import { getTranslations, setRequestLocale } from 'next-intl/server';
import SubmitBusinessForm from '@/components/SubmitBusinessForm';
import { getCategories } from '@/lib/queries';
import type { Locale } from '@/types';

export default async function SubmitPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  setRequestLocale(locale);
  const loc = locale as Locale;
  const t = await getTranslations('submit');
  const categories = await getCategories();

  return (
    <div className="container-page py-10">
      <header className="mx-auto mb-8 max-w-2xl">
        <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">{t('title')}</h1>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">{t('intro')}</p>
      </header>
      <SubmitBusinessForm categories={categories} locale={loc} />
    </div>
  );
}
