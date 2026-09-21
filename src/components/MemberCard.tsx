import { Link } from '@/i18n/navigation';
import MemberAvatar from './MemberAvatar';
import { localized, type Locale, type Member, type Category } from '@/types';

export default function MemberCard({
  member,
  locale,
  categories,
}: {
  member: Member;
  locale: Locale;
  categories: Category[];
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
