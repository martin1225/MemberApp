import { getTranslations, setRequestLocale } from 'next-intl/server';

export default async function AboutPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  setRequestLocale(locale);
  const t = await getTranslations('about');

  return (
    <div className="container-page max-w-3xl py-12">
      <h1 className="text-3xl font-bold text-stone-900">{t('title')}</h1>
      <p className="mt-4 leading-relaxed text-stone-700">{t('intro')}</p>

      <div className="mt-8 rounded-2xl border border-brand-100 bg-brand-50 p-6">
        <h2 className="text-lg font-semibold text-brand-700">{t('missionTitle')}</h2>
        <p className="mt-2 leading-relaxed text-stone-700">{t('mission')}</p>
      </div>

      <h2 className="mt-10 text-lg font-semibold text-stone-900">{t('contactTitle')}</h2>
      <dl className="mt-4 space-y-3 text-sm">
        <div className="flex gap-3">
          <dt className="w-24 shrink-0 text-stone-400">{t('addressLabel')}</dt>
          <dd className="font-medium text-stone-800">Kota Bharu, Kelantan, Malaysia</dd>
        </div>
        <div className="flex gap-3">
          <dt className="w-24 shrink-0 text-stone-400">{t('phoneLabel')}</dt>
          <dd className="font-medium text-stone-800">+609-000 0000</dd>
        </div>
        <div className="flex gap-3">
          <dt className="w-24 shrink-0 text-stone-400">{t('emailLabel')}</dt>
          <dd className="font-medium text-stone-800">info@kelantancocc.org</dd>
        </div>
      </dl>
    </div>
  );
}
