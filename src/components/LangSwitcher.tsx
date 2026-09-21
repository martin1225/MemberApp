'use client';

import { useLocale } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';

export default function LangSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  const other = locale === 'zh' ? 'en' : 'zh';
  const label = locale === 'zh' ? 'EN' : '中';

  const switchLocale = () => {
    // `pathname` is the already-resolved, locale-free path, so it carries any
    // dynamic segment (e.g. /members/jin-long-restaurant) across the switch.
    router.replace(pathname, { locale: other });
  };

  return (
    <button
      type="button"
      onClick={switchLocale}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-stone-300 text-sm font-semibold text-stone-700 transition hover:border-brand-500 hover:text-brand-600"
      aria-label={other === 'en' ? 'Switch to English' : '切换到中文'}
      title={other === 'en' ? 'English' : '中文'}
    >
      {label}
    </button>
  );
}
