import type { Metadata, Viewport } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { SITE_URL } from '@/lib/site';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import PWARegister from '@/components/PWARegister';
import InstallPrompt from '@/components/InstallPrompt';
import '../globals.css';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'meta' });
  const shortName = t('title').split('·')[0].trim();
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
  // Trailing slash so relative canonical/alternate URLs keep the base path.
  const metadataBase = new URL(SITE_URL.endsWith('/') ? SITE_URL : `${SITE_URL}/`);
  return {
    metadataBase,
    title: {
      default: t('title'),
      template: `%s · ${shortName}`,
    },
    description: t('description'),
    manifest: `${base}/manifest.json`,
    applicationName: t('title'),
    alternates: {
      canonical: `${locale}`,
      languages: { zh: 'zh', en: 'en' },
    },
    openGraph: {
      type: 'website',
      siteName: shortName,
      title: t('title'),
      description: t('description'),
      locale: locale === 'zh' ? 'zh_CN' : 'en_US',
      images: ['icons/icon-512.png'],
    },
    twitter: {
      card: 'summary',
      title: t('title'),
      description: t('description'),
    },
    appleWebApp: {
      capable: true,
      statusBarStyle: 'default',
      title: 'Set Kito',
    },
    icons: {
      icon: `${base}/icons/favicon-32.png`,
      apple: `${base}/icons/apple-touch-icon.png`,
    },
  };
}

export const viewport: Viewport = {
  themeColor: '#c8102e',
  width: 'device-width',
  initialScale: 1,
};

export default async function LocaleLayout({
  children,
  params: { locale },
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  if (!routing.locales.includes(locale as any)) {
    notFound();
  }
  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html lang={locale}>
      <body className="flex min-h-screen flex-col">
        <NextIntlClientProvider messages={messages}>
          <PWARegister />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <InstallPrompt />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
