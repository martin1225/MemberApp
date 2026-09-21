import Image from 'next/image';

const GRADIENTS = [
  'from-brand-500 to-brand-700',
  'from-rose-500 to-brand-600',
  'from-amber-500 to-brand-600',
  'from-red-500 to-rose-700',
  'from-orange-500 to-brand-700',
  'from-brand-600 to-stone-800',
];

function pickGradient(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return GRADIENTS[hash % GRADIENTS.length];
}

function initials(name: string): string {
  const cn = name.replace(/[^一-龥]/g, '');
  if (cn.length >= 1) return cn.slice(0, 2); // use Chinese chars if present
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export default function MemberAvatar({
  name,
  logoUrl,
  size = 56,
  rounded = 'rounded-2xl',
}: {
  name: string;
  logoUrl?: string | null;
  size?: number;
  rounded?: string;
}) {
  if (logoUrl) {
    return (
      <div
        className={`relative overflow-hidden ${rounded} border border-stone-200 bg-white`}
        style={{ width: size, height: size }}
      >
        <Image src={logoUrl} alt={name} fill className="object-contain p-1" sizes={`${size}px`} />
      </div>
    );
  }
  return (
    <div
      className={`flex shrink-0 items-center justify-center bg-gradient-to-br ${pickGradient(
        name,
      )} ${rounded} font-bold text-white shadow-inner`}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
      aria-hidden
    >
      {initials(name)}
    </div>
  );
}
