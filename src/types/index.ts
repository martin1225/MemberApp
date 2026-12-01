export interface Category {
  id: string;
  slug: string;
  name_zh: string;
  name_en: string;
  icon: string; // emoji or icon key
}

export interface MembershipTier {
  id: string;
  name_zh: string;
  name_en: string;
  rank: number;
}

export interface Member {
  id: string;
  slug: string;
  status: 'active' | 'inactive';
  featured: boolean;
  company_name_zh: string;
  company_name_en: string;
  contact_person: string;
  position_zh: string;
  position_en: string;
  phone: string;
  whatsapp: string | null;
  email: string | null;
  website: string | null;
  address_zh: string;
  address_en: string;
  google_maps_url: string | null;
  logo_url: string | null;
  cover_photo_url: string | null;
  description_zh: string;
  description_en: string;
  established_year: number | null;
  joined_year: number | null;
  tier_id: string | null;
  latitude: number | null;
  longitude: number | null;
  category_slugs: string[];
}

// Convenience helpers for locale-aware field access.
export type Locale = 'zh' | 'en';

export function localized<T extends Record<string, any>>(
  obj: T,
  base: string,
  locale: Locale,
): string {
  const key = `${base}_${locale}`;
  return (obj[key] ?? obj[`${base}_zh`] ?? obj[`${base}_en`] ?? '') as string;
}
