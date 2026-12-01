import { Link } from '@/i18n/navigation';
import MemberAvatar from './MemberAvatar';
import { localized, type Locale, type Member, type Category } from '@/types';

export default function MemberCard({
  member,
  locale,
  categories,
  distanceLabel = null,
}: {
  member: Member;
  locale: Locale;
  categories: Category[];
  distanceLabel?: string | null;
}) {
  const name = localized(member, 'company_name', locale);
  const desc = localized(member, 'description', locale);
  const memberCats = categories.filter((c) => member.category_slugs.includes(c.slug));

  return (
    <Link
      href={`/members/${member.slug}`}
      className="card group flex flex-col overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
    >
      <div className="flex items-start gap-4 p-5">
        <MemberAvatar name={name} logoUrl={member.logo_url} size={56} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold text-stone-900 group-hover:text-brand-600">
            {name}
          </h3>
          <p className="truncate text-sm text-stone-500">{member.contact_person}</p>
        </div>
        {distanceLabel && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-50 px-2 py-1 text-xs font-semibold text-brand-700">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" /><circle cx="12" cy="10" r="3" />
            </svg>
            {distanceLabel}
          </span>
        )}
      </div>
      <p className="line-clamp-2 px-5 text-sm leading-relaxed text-stone-600">{desc}</p>
      <div className="mt-auto flex flex-wrap gap-1.5 p-5 pt-4">
        {memberCats.map((c) => (
          <span
            key={c.id}
            className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700"
          >
            <span aria-hidden>{c.icon}</span>
            {localized(c, 'name', locale)}
          </span>
        ))}
      </div>
    </Link>
  );
}
