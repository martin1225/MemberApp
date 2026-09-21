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
    .from('categories')
    .select('*')
    .order('name_en', { ascending: true });
  if (error || !data) return sampleCategories;
  return data as Category[];
}

export async function getTiers(): Promise<MembershipTier[]> {
  if (!supabase) return sampleTiers;
  const { data, error } = await supabase.from('membership_tiers').select('*');
  if (error || !data) return sampleTiers;
  return data as MembershipTier[];
}

export async function getMembers(): Promise<Member[]> {
  if (!supabase) return sampleMembers.filter((m) => m.status === 'active');
  const { data, error } = await supabase
    .from('members_with_categories') // view that includes category_slugs
    .select('*')
    .eq('status', 'active')
    .order('company_name_en', { ascending: true });
  if (error || !data) return sampleMembers.filter((m) => m.status === 'active');
  return data as Member[];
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
    .from('members_with_categories')
    .select('*')
    .eq('slug', slug)
    .single();
  if (error || !data) {
    return sampleMembers.find((m) => m.slug === slug) ?? null;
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
