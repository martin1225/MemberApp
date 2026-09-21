import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import MemberAvatar from '@/components/MemberAvatar';
import JsonLd from '@/components/JsonLd';
import { getAllMemberSlugs, getCategories, getMemberBySlug } from '@/lib/queries';
import { localized, type Locale, type Member } from '@/types';
import { SITE_URL } from '@/lib/site';

export async function generateStaticParams() {
  const slugs = await getAllMemberSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params: { locale, slug },
}: {
  params: { locale: string; slug: string };
}): Promise<Metadata> {
  const member = await getMemberBySlug(slug);
  if (!member) return {};
  const loc = locale as Locale;
  const name = localized(member, 'company_name', loc);
  return {
    title: name,
    description: localized(member, 'description', loc).slice(0, 160),
  };
}

function ContactRow({
  icon,
  label,
  value,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  href?: string;
}) {
  const content = (
    <div className="flex items-start gap-3 py-3">
      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-xs text-stone-400">{label}</p>
        <p className="break-words text-sm font-medium text-stone-800">{value}</p>
      </div>
    </div>
  );
  return href ? (
    <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="block rounded-lg hover:bg-stone-50">
      {content}
    </a>
  ) : (
    content
  );
}

export default async function MemberProfile({
  params: { locale, slug },
}: {
  params: { locale: string; slug: string };
}) {
  setRequestLocale(locale);
  const loc = locale as Locale;
  const t = await getTranslations('member');

  const [member, categories] = await Promise.all([getMemberBySlug(slug), getCategories()]);
  if (!member) notFound();

  const m = member as Member;
  const name = localized(m, 'company_name', loc);
  const desc = localized(m, 'description', loc);
  const address = localized(m, 'address', loc);
  const position = localized(m, 'position', loc);
  const memberCats = categories.filter((c) => m.category_slugs.includes(c.slug));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name,
    description: desc,
    telephone: m.phone,
    email: m.email ?? undefined,
    url: m.website ?? `${SITE_URL}/${loc}/members/${m.slug}`,
    address: { '@type': 'PostalAddress', streetAddress: address, addressRegion: 'Kelantan', addressCountry: 'MY' },
    foundingDate: m.established_year ? String(m.established_year) : undefined,
  };

  return (
    <div className="container-page py-8">
      <JsonLd data={jsonLd} />
      <Link href="/members" className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-stone-500 hover:text-brand-600">
        ← {t('backToMembers')}
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main */}
        <div className="lg:col-span-2">
          <div className="card overflow-hidden">
            <div className="h-28 bg-gradient-to-r from-brand-500 to-brand-700 sm:h-36" />
            <div className="px-6 pb-6">
              <div className="-mt-10 flex items-end gap-4">
                <div className="rounded-2xl ring-4 ring-white">
                  <MemberAvatar name={name} logoUrl={m.logo_url} size={80} />
                </div>
              </div>
              <h1 className="mt-4 text-2xl font-bold text-stone-900">{name}</h1>
              <p className="mt-1 text-sm text-stone-500">
                {m.contact_person} · {position}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {memberCats.map((c) => (
                  <Link
                    key={c.id}
                    href={`/categories/${c.slug}`}
                    className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 hover:bg-brand-100"
                  >
                    <span aria-hidden>{c.icon}</span>
                    {localized(c, 'name', loc)}
                  </Link>
                ))}
              </div>

              <h2 className="mt-8 text-sm font-semibold uppercase tracking-wide text-stone-400">
                {t('about')}
              </h2>
              <p className="mt-2 leading-relaxed text-stone-700">{desc}</p>

              <div className="mt-6 grid grid-cols-2 gap-4 border-t border-stone-100 pt-6 sm:max-w-sm">
                {m.established_year && (
                  <div>
                    <p className="text-xs text-stone-400">{t('established')}</p>
                    <p className="text-lg font-semibold text-stone-800">{m.established_year}</p>
                  </div>
                )}
                {m.joined_year && (
                  <div>
                    <p className="text-xs text-stone-400">{t('joined')}</p>
                    <p className="text-lg font-semibold text-stone-800">{m.joined_year}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Contact sidebar */}
        <aside className="lg:col-span-1">
          <div className="card sticky top-20 p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-400">
              {t('contactPerson')}
            </h2>
            <div className="mt-2 divide-y divide-stone-100">
              <ContactRow
                icon={<PhoneIcon />}
                label={t('phone')}
                value={m.phone}
                href={`tel:${m.phone.replace(/\s/g, '')}`}
              />
              {m.whatsapp && (
                <ContactRow
                  icon={<WhatsappIcon />}
                  label={t('whatsapp')}
                  value={`+${m.whatsapp}`}
                  href={`https://wa.me/${m.whatsapp}`}
                />
              )}
              {m.email && (
                <ContactRow icon={<MailIcon />} label={t('email')} value={m.email} href={`mailto:${m.email}`} />
              )}
              {m.website && (
                <ContactRow
                  icon={<GlobeIcon />}
                  label={t('website')}
                  value={m.website.replace(/^https?:\/\//, '')}
                  href={m.website}
                />
              )}
              <ContactRow
                icon={<PinIcon />}
                label={t('address')}
                value={address}
                href={m.google_maps_url ?? undefined}
              />
            </div>

            <a href={`tel:${m.phone.replace(/\s/g, '')}`} className="btn-primary mt-4 w-full">
              <PhoneIcon /> {t('callNow')}
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* --- inline icons --- */
function PhoneIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.6A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.4c1 .3 1.9.6 2.9.7a2 2 0 0 1 1.7 2z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function WhatsappIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2a10 10 0 0 0-8.5 15.3L2 22l4.8-1.5A10 10 0 1 0 12 2zm0 2a8 8 0 0 1 6.6 12.5l-.3.4.7 2.4-2.5-.7-.4.2A8 8 0 1 1 12 4zm-3 4c-.2 0-.5.1-.7.3-.3.3-.9.9-.9 2.1s.9 2.5 1 2.6c.1.2 1.8 2.8 4.4 3.8 2.2.9 2.6.7 3.1.6.5 0 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2 0-.1-.2-.2-.5-.3l-1.7-.8c-.2-.1-.4-.1-.6.1l-.6.8c-.1.2-.3.2-.5.1-.7-.3-1.4-.6-2.1-1.4-.5-.6-.9-1.3-1-1.5-.1-.2 0-.3.1-.4l.4-.5c.1-.2.1-.3.2-.5 0-.2 0-.3-.1-.5l-.7-1.7c-.2-.4-.4-.4-.6-.4H9z" />
    </svg>
  );
}
function MailIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" />
    </svg>
  );
}
function GlobeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18z" />
    </svg>
  );
}
function PinIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" /><circle cx="12" cy="10" r="3" />
    </svg>
  );
}
