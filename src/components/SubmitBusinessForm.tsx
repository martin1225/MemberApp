'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { localized, type Category, type Locale } from '@/types';
import { submitBusiness, type BusinessSubmissionInput } from '@/lib/submissions';
import { getCurrentPosition } from '@/lib/geo';

const EMPTY: BusinessSubmissionInput = {
  company_name_zh: '',
  company_name_en: '',
  category_slugs: [],
  contact_person: '',
  phone: '',
  whatsapp: '',
  email: '',
  website: '',
  address: '',
  description: '',
  latitude: null,
  longitude: null,
  submitter_email: '',
};

export default function SubmitBusinessForm({
  categories,
  locale,
}: {
  categories: Category[];
  locale: Locale;
}) {
  const t = useTranslations('submit');
  const [form, setForm] = useState<BusinessSubmissionInput>(EMPTY);
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [geo, setGeo] = useState<'idle' | 'locating' | 'set' | 'error'>('idle');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<null | 'supabase' | 'demo'>(null);

  const set = <K extends keyof BusinessSubmissionInput>(k: K, v: BusinessSubmissionInput[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const toggleCategory = (slug: string) =>
    setForm((f) => ({
      ...f,
      category_slugs: f.category_slugs.includes(slug)
        ? f.category_slugs.filter((s) => s !== slug)
        : [...f.category_slugs, slug],
    }));

  const onPhoto = (file: File | null) => {
    setPhoto(file);
    setPhotoPreview(file ? URL.createObjectURL(file) : null);
  };

  const captureLocation = async () => {
    setGeo('locating');
    try {
      const pos = await getCurrentPosition();
      set('latitude', pos.lat);
      set('longitude', pos.lng);
      setGeo('set');
    } catch {
      setGeo('error');
    }
  };

  const nameOk = form.company_name_zh.trim() || form.company_name_en.trim();
  const canSubmit = nameOk && form.category_slugs.length > 0 && form.phone.trim();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!nameOk) return setError(t('required'));
    if (form.category_slugs.length === 0) return setError(t('pickCategory'));
    if (!form.phone.trim()) return setError(t('required'));
    setSubmitting(true);
    const res = await submitBusiness(form, photo);
    setSubmitting(false);
    if (res.ok) {
      setDone(res.mode);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setError(res.error);
    }
  };

  const reset = () => {
    setForm(EMPTY);
    onPhoto(null);
    setGeo('idle');
    setDone(null);
  };

  if (done) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-green-200 bg-green-50 p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-500 text-white">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M20 6 9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h2 className="mt-4 text-xl font-bold text-stone-900">{t('successTitle')}</h2>
        <p className="mt-2 text-sm text-stone-600">{t('successText')}</p>
        {done === 'demo' && (
          <p className="mt-3 rounded-lg bg-amber-100 px-3 py-2 text-xs text-amber-800">
            {t('demoNote')}
          </p>
        )}
        <div className="mt-6 flex justify-center gap-3">
          <button onClick={reset} className="btn-primary">{t('submitAnother')}</button>
          <Link href="/" className="btn-outline">{t('backHome')}</Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-2xl space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={`${t('nameZh')} *`}>
          <input className="inp" value={form.company_name_zh}
            onChange={(e) => set('company_name_zh', e.target.value)} />
        </Field>
        <Field label={t('nameEn')}>
          <input className="inp" value={form.company_name_en}
            onChange={(e) => set('company_name_en', e.target.value)} />
        </Field>
      </div>

      <Field label={`${t('category')} *`} hint={t('categoryHint')}>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => {
            const on = form.category_slugs.includes(c.slug);
            return (
              <button type="button" key={c.id} onClick={() => toggleCategory(c.slug)}
                className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  on ? 'bg-brand-500 text-white' : 'bg-white text-stone-600 ring-1 ring-stone-300 hover:ring-brand-400'
                }`}>
                <span aria-hidden>{c.icon}</span>
                {localized(c, 'name', locale)}
              </button>
            );
          })}
        </div>
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={`${t('phone')} *`}>
          <input className="inp" value={form.phone} inputMode="tel"
            onChange={(e) => set('phone', e.target.value)} />
        </Field>
        <Field label={t('whatsapp')}>
          <input className="inp" value={form.whatsapp} inputMode="numeric"
            onChange={(e) => set('whatsapp', e.target.value)} />
        </Field>
        <Field label={t('contactPerson')}>
          <input className="inp" value={form.contact_person}
            onChange={(e) => set('contact_person', e.target.value)} />
        </Field>
        <Field label={t('email')}>
          <input className="inp" type="email" value={form.email}
            onChange={(e) => set('email', e.target.value)} />
        </Field>
        <Field label={t('website')}>
          <input className="inp" value={form.website} inputMode="url"
            onChange={(e) => set('website', e.target.value)} />
        </Field>
        <Field label={t('submitterEmail')}>
          <input className="inp" type="email" value={form.submitter_email}
            onChange={(e) => set('submitter_email', e.target.value)} />
        </Field>
      </div>

      <Field label={t('address')}>
        <input className="inp" value={form.address}
          onChange={(e) => set('address', e.target.value)} />
      </Field>

      <Field label={t('description')}>
        <textarea className="inp min-h-[96px] resize-y" value={form.description}
          onChange={(e) => set('description', e.target.value)} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t('photo')} hint={t('photoHint')}>
          <input type="file" accept="image/*" onChange={(e) => onPhoto(e.target.files?.[0] ?? null)}
            className="block w-full text-sm text-stone-600 file:mr-3 file:rounded-full file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-brand-700 hover:file:bg-brand-100" />
          {photoPreview && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photoPreview} alt="" className="mt-2 h-28 w-full rounded-lg object-cover" />
          )}
        </Field>
        <Field label={t('location')}>
          <button type="button" onClick={captureLocation} className="btn-outline w-full">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" /><circle cx="12" cy="10" r="3" />
            </svg>
            {geo === 'locating' ? t('submitting') : t('useMyLocation')}
          </button>
          {geo === 'set' && form.latitude != null && (
            <p className="mt-2 text-xs text-green-700">
              ✓ {t('locationSet')} ({form.latitude.toFixed(4)}, {form.longitude!.toFixed(4)})
            </p>
          )}
          {geo === 'error' && <p className="mt-2 text-xs text-brand-600">{t('required')}</p>}
        </Field>
      </div>

      {error && (
        <p className="rounded-lg bg-brand-50 px-3 py-2 text-sm font-medium text-brand-700">{error}</p>
      )}

      <button type="submit" disabled={submitting || !canSubmit}
        className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-50">
        {submitting ? t('submitting') : t('submitButton')}
      </button>
    </form>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-stone-700">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-stone-400">{hint}</span>}
    </label>
  );
}
