import type { Locale } from '@/types';

export interface CommitteeMember {
  id: string;
  name_zh: string;
  name_en: string;
  role_zh: string;
  role_en: string;
  company_zh: string;
  company_en: string;
  /** Sort order — lower appears first. */
  rank: number;
}

/**
 * Office bearers of the current term. This is bundled sample data; the same
 * shape can be moved to a Supabase `committee` table later (public read).
 */
export const committeeMembers: CommitteeMember[] = [
  { id: 'c1', name_zh: '陈明华', name_en: 'Tan Meng Hua', role_zh: '会长', role_en: 'President', company_zh: '金龙海鲜楼', company_en: 'Kim Long Seafood Restaurant', rank: 1 },
  { id: 'c2', name_zh: '林文成', name_en: 'Lim Boon Seng', role_zh: '署理会长', role_en: 'Deputy President', company_zh: '成发五金有限公司', company_en: 'Seng Huat Hardware Sdn Bhd', rank: 2 },
  { id: 'c3', name_zh: '黄美玲', name_en: 'Wong Mei Ling', role_zh: '副会长', role_en: 'Vice President', company_zh: '金凤凰珠宝金行', company_en: 'Golden Phoenix Jewellery', rank: 3 },
  { id: 'c4', name_zh: '王振发', name_en: 'Ong Chin Huat', role_zh: '副会长', role_en: 'Vice President', company_zh: '建佳工程有限公司', company_en: 'Bina Jaya Construction Sdn Bhd', rank: 3 },
  { id: 'c5', name_zh: '李志明', name_en: 'Lee Chee Meng', role_zh: '总秘书', role_en: 'Secretary General', company_zh: '李氏会计事务所', company_en: 'Lee & Associates', rank: 4 },
  { id: 'c6', name_zh: '蔡成福', name_en: 'Chua Seng Hock', role_zh: '总财政', role_en: 'Treasurer General', company_zh: '丰泰贸易商行', company_en: 'Hong Thai Trading', rank: 5 },
  { id: 'c7', name_zh: '张连福', name_en: 'Teoh Lian Hock', role_zh: '理事', role_en: 'Committee Member', company_zh: '绿野农业种植', company_en: 'Green Field Agro Plantation', rank: 6 },
  { id: 'c8', name_zh: '吴家伟', name_en: 'Goh Kah Wai', role_zh: '理事', role_en: 'Committee Member', company_zh: '泰成汽车维修中心', company_en: 'Thye Seng Motor Service', rank: 6 },
];

export function localizedCommittee(c: CommitteeMember, base: string, locale: Locale): string {
  const key = `${base}_${locale}` as keyof CommitteeMember;
  return (c[key] ?? c[`${base}_zh` as keyof CommitteeMember] ?? '') as string;
}
