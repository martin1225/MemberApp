import type { Category, Locale } from '@/types';

/**
 * Lightweight, offline "AI guess" for search. Maps free-text queries (English,
 * Chinese or Malay) to the most likely business category using a curated
 * synonym/keyword lexicon. No network, no API key — runs entirely in-browser.
 *
 * It complements (never replaces) exact text matching: the directory still
 * searches names/descriptions/contacts for literal matches first; this adds a
 * "did you mean <category>?" suggestion. The interface mirrors what a real LLM
 * endpoint would return, so it can be swapped for one later.
 */

interface CategoryLexicon {
  slug: string;
  // Friendly "business type" label shown in the guess, per locale.
  label: { en: string; zh: string };
  // Keywords/synonyms (lowercased). Matched as word-ish substrings.
  terms: string[];
}

const LEXICON: CategoryLexicon[] = [
  {
    slug: 'hardware',
    label: { en: 'Hardware shop', zh: '五金店' },
    terms: [
      'hammer', 'nail', 'screw', 'screwdriver', 'drill', 'tool', 'tools', 'bolt',
      'wrench', 'spanner', 'saw', 'ladder', 'cement', 'paint', 'brush', 'pipe',
      'plumbing', 'tap', 'wire', 'cable', 'electrical', 'hose', 'hinge', 'lock',
      'padlock', 'grinder', 'welding', 'steel', 'metal', 'hardware',
      '五金', '工具', '锤', '锤子', '钉', '螺丝', '钻', '油漆', '水泥', '水管', '电线', '铁',
      'alat', 'tukul', 'paku', 'skru', 'besi', 'simen', 'cat', 'perkakasan',
    ],
  },
  {
    slug: 'food-beverage',
    label: { en: 'Restaurant / Eatery', zh: '餐饮商家' },
    terms: [
      'food', 'eat', 'restaurant', 'cafe', 'coffee', 'kopitiam', 'noodle', 'noodles',
      'seafood', 'chicken', 'rice', 'bakery', 'cake', 'dessert', 'drink', 'tea',
      'dim sum', 'steamboat', 'catering', 'banquet', 'halal', 'breakfast', 'lunch',
      'dinner', 'snack', 'bbq',
      '吃', '餐', '饭', '面', '海鲜', '咖啡', '茶', '面包', '蛋糕', '甜品', '餐馆', '餐厅', '美食', '饮料',
      'makan', 'makanan', 'nasi', 'mee', 'kedai makan', 'restoran', 'kopi', 'minuman', 'roti',
    ],
  },
  {
    slug: 'gold-jewellery',
    label: { en: 'Goldsmith / Jeweller', zh: '金行珠宝' },
    terms: [
      'gold', 'jewel', 'jewellery', 'jewelry', 'ring', 'necklace', 'bracelet',
      'earring', 'bangle', 'diamond', 'silver', 'pawn', 'goldsmith',
      '金', '黄金', '珠宝', '首饰', '戒指', '项链', '手镯', '钻石', '银',
      'emas', 'barang kemas', 'cincin', 'rantai', 'berlian', 'perak',
    ],
  },
  {
    slug: 'construction',
    label: { en: 'Contractor / Builder', zh: '建筑工程商' },
    terms: [
      'build', 'builder', 'construction', 'contractor', 'renovation', 'renovate',
      'concrete', 'brick', 'roofing', 'roof', 'tiling', 'tiles', 'flooring',
      'cidb', 'civil', 'infrastructure', 'piling', 'scaffold',
      '建筑', '工程', '承包', '装修', '翻新', '混凝土', '砖', '屋顶', '地砖', '承包商',
      'bina', 'binaan', 'kontraktor', 'ubahsuai', 'konkrit', 'bumbung', 'jubin',
    ],
  },
  {
    slug: 'retail',
    label: { en: 'Retail / Trading shop', zh: '零售商号' },
    terms: [
      'shop', 'store', 'buy', 'retail', 'wholesale', 'supplier', 'provisions',
      'grocery', 'groceries', 'minimart', 'supermarket', 'trading', 'goods',
      'stationery', 'clothing', 'apparel', 'electronics', 'phone',
      '零售', '批发', '商店', '杂货', '超市', '贸易', '供应', '文具', '服装', '电器',
      'kedai', 'borong', 'runcit', 'barangan', 'pakaian', 'elektronik',
    ],
  },
  {
    slug: 'automotive',
    label: { en: 'Car / Motor workshop', zh: '汽车维修' },
    terms: [
      'car', 'motor', 'motorcycle', 'bike', 'vehicle', 'tyre', 'tire', 'battery',
      'workshop', 'garage', 'repair', 'service', 'spare part', 'spareparts',
      'aircond', 'engine', 'oil change', 'towing', 'accident',
      '汽车', '摩托', '车', '轮胎', '电池', '修车', '维修', '车厂', '零件', '冷气', '引擎',
      'kereta', 'motosikal', 'tayar', 'bateri', 'bengkel', 'servis', 'alat ganti', 'enjin',
    ],
  },
  {
    slug: 'agriculture',
    label: { en: 'Farm / Plantation', zh: '农业种植' },
    terms: [
      'farm', 'farming', 'plantation', 'estate', 'palm', 'oil palm', 'durian',
      'rubber', 'crop', 'harvest', 'fertilizer', 'fertiliser', 'seed', 'nursery',
      'livestock', 'agriculture', 'agro',
      '农', '农业', '种植', '园丘', '油棕', '榴莲', '橡胶', '肥料', '种子', '畜牧',
      'ladang', 'pertanian', 'sawit', 'getah', 'baja', 'benih', 'ternakan',
    ],
  },
  {
    slug: 'professional-services',
    label: { en: 'Professional services', zh: '专业服务' },
    terms: [
      'accountant', 'accounting', 'audit', 'tax', 'lawyer', 'legal', 'law',
      'consultant', 'consulting', 'secretarial', 'insurance', 'agent', 'clinic',
      'doctor', 'dentist', 'printing', 'design', 'it', 'software',
      '会计', '审计', '税务', '律师', '法律', '咨询', '顾问', '秘书', '保险', '诊所', '印刷', '设计',
      'akaun', 'audit', 'cukai', 'peguam', 'guaman', 'perunding', 'insurans', 'klinik', 'percetakan',
    ],
  },
];

export interface SearchGuess {
  slug: string;
  label: string; // localized business-type label, e.g. "Hardware shop"
  score: number;
}

/**
 * Infer the most likely category for a query. Returns the best guess (or null
 * if nothing meaningful matched). `exactCount` lets callers suppress the guess
 * when it merely echoes a category the user is already clearly in.
 */
export function guessCategory(query: string, locale: Locale): SearchGuess | null {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return null;

  let best: SearchGuess | null = null;
  for (const entry of LEXICON) {
    let score = 0;
    for (const term of entry.terms) {
      if (q.includes(term)) {
        // Longer, more specific terms weigh more; whole-query match weighs most.
        score += q === term ? 5 : term.length >= 4 ? 2 : 1;
      }
    }
    if (score > 0 && (!best || score > best.score)) {
      best = { slug: entry.slug, label: entry.label[locale] ?? entry.label.en, score };
    }
  }
  return best;
}

/** Resolve a guess slug to its Category object (for filtering + icon). */
export function categoryForGuess(
  guess: SearchGuess,
  categories: Category[],
): Category | undefined {
  return categories.find((c) => c.slug === guess.slug);
}
