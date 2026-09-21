import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';

export default function Footer() {
  const t = useTranslations();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-stone-200 bg-white">
      <div className="container-page grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-lg font-bold text-white">
              丹
            </span>
            <span className="text-sm font-bold text-stone-900">{t('nav.brandShort')}</span>
          </div>
          <p className="mt-3 max-w-xs text-sm text-stone-500">{t('footer.tagline')}</p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-stone-900">{t('footer.quickLinks')}</h4>
          <ul className="mt-3 space-y-2 text-sm text-stone-600">
            <li><Link href="/" className="hover:text-brand-600">{t('nav.home')}</Link></li>
            <li><Link href="/members" className="hover:text-brand-600">{t('nav.members')}</Link></li>
            <li><Link href="/committee" className="hover:text-brand-600">{t('nav.committee')}</Link></li>
            <li><Link href="/about" className="hover:text-brand-600">{t('nav.about')}</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-stone-900">{t('footer.contact')}</h4>
          <ul className="mt-3 space-y-2 text-sm text-stone-600">
            <li>Kota Bharu, Kelantan, Malaysia</li>
            <li>+609-000 0000</li>
            <li>info@kelantancocc.org</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-stone-200 py-5">
        <p className="container-page text-center text-xs text-stone-400">
          © {year} {t('meta.title').split('·')[0].trim()} · {t('footer.rights')}
        </p>
      </div>
    </footer>
  );
}
