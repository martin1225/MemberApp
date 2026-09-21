import type { Metadata, Viewport } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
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
  return {
    title: {
      default: t('title'),
      template: `%s · ${t('title').split('·')[0].trim()}`,
    },
    description: t('description'),
    manifest: '/manifest.json',
    applicationName: t('title'),
    appleWebApp: {
      capable: true,
      statusBarStyle: 'default',
      title: '丹中总商会',
    },
    icons: {
      icon: '/icons/favicon-32.png',
      apple: '/icons/apple-touch-icon.png',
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
