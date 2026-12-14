import { supabase } from './supabase';
import { sampleCategories, sampleMembers, sampleTiers } from './sample-data';
import type { Category, Member, MembershipTier } from '@/types';

/**
 * Data access layer. Each function reads from Supabase when configured and
 * otherwise falls back to the bundled sample data, so pages work in both cases.
 *
 * Supabase table `members` is expected to expose a `category_slugs text[]`
 * column (or a view that aggregates the join table) — see supabase/schema.sql.
 */

export async function getCategories(): Promise<Category[]> {
  if (!supabase) return sampleCategories;
  const { data, error } = await supabase
    .from('sk_categories')
    .select('*')
    .order('name_en', { ascending: true });
  if (error || !data) return sampleCategories;
  return data as Category[];
}

export async function getTiers(): Promise<MembershipTier[]> {
  if (!supabase) return sampleTiers;
  const { data, error } = await supabase.from('sk_membership_tiers').select('*');
  if (error || !data) return sampleTiers;
  return data as MembershipTier[];
}

export async function getMembers(): Promise<Member[]> {
  if (!supabase) return sampleMembers.filter((m) => m.status === 'active');
  const [members, approved] = await Promise.all([
    supabase
      .from('sk_members_with_categories') // view that includes category_slugs
      .select('*')
      .eq('status', 'active')
      .order('company_name_en', { ascending: true }),
    // Community submissions approved by an admin appear alongside members.
    supabase.from('sk_business_submissions').select('*').eq('status', 'approved'),
  ]);
  if (members.error || !members.data) {
    return sampleMembers.filter((m) => m.status === 'active');
  }
  const curated = members.data as Member[];
  const fromSubmissions = (approved.data ?? []).map(submissionToMember);
  return [...curated, ...fromSubmissions];
}

/** Map an approved community submission to the Member shape used by the UI. */
function submissionToMember(s: any): Member {
  const name = s.company_name_en || s.company_name_zh || 'business';
  const slug =
    `s-${s.id}`.slice(0, 8) +
    '-' +
    name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  return {
    id: `sub-${s.id}`,
    slug,
    status: 'active',
    featured: false,
    company_name_zh: s.company_name_zh || s.company_name_en || '',
    company_name_en: s.company_name_en || s.company_name_zh || '',
    contact_person: s.contact_person || '',
    position_zh: '',
    position_en: '',
    phone: s.phone || '',
    whatsapp: s.whatsapp ?? null,
    email: s.email ?? null,
    website: s.website ?? null,
    address_zh: s.address || '',
    address_en: s.address || '',
    google_maps_url:
      s.latitude != null ? `https://maps.google.com/?q=${s.latitude},${s.longitude}` : null,
    logo_url: s.photo_url ?? null,
    cover_photo_url: s.photo_url ?? null,
    description_zh: s.description || '',
    description_en: s.description || '',
    established_year: null,
    joined_year: new Date(s.created_at ?? Date.now()).getFullYear(),
    tier_id: null,
    latitude: s.latitude ?? null,
    longitude: s.longitude ?? null,
    category_slugs: s.category_slugs ?? [],
  };
}

export async function getFeaturedMembers(): Promise<Member[]> {
  const members = await getMembers();
  return members.filter((m) => m.featured);
}

export async function getMemberBySlug(slug: string): Promise<Member | null> {
  if (!supabase) {
    return sampleMembers.find((m) => m.slug === slug) ?? null;
  }
  const { data, error } = await supabase
    .from('sk_members_with_categories')
    .select('*')
    .eq('slug', slug)
    .single();
  if (error || !data) {
    // Not a curated member — check approved community submissions.
    const all = await getMembers();
    return all.find((m) => m.slug === slug) ?? null;
  }
  return data as Member;
}

export async function getMembersByCategory(slug: string): Promise<Member[]> {
  const members = await getMembers();
  return members.filter((m) => m.category_slugs.includes(slug));
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const categories = await getCategories();
  return categories.find((c) => c.slug === slug) ?? null;
}

/** All active member slugs — used for static generation of profile pages. */
export async function getAllMemberSlugs(): Promise<string[]> {
  const members = await getMembers();
  return members.map((m) => m.slug);
}
