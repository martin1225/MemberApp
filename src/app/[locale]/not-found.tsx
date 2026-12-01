import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';

export default async function NotFound() {
  const t = await getTranslations('member');
  const tn = await getTranslations('nav');
  return (
    <div className="container-page flex flex-col items-center justify-center py-24 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-500 text-lg font-extrabold tracking-tight text-white">
        SK
      </span>
      <h1 className="mt-6 text-2xl font-bold text-stone-900">{t('notFoundTitle')}</h1>
      <p className="mt-2 text-stone-500">{t('notFoundText')}</p>
      <Link href="/" className="btn-primary mt-6">
        {tn('home')}
      </Link>
    </div>
  );
}
