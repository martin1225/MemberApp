import { supabase, isSupabaseConfigured } from './supabase';

export interface BusinessSubmissionInput {
  company_name_zh: string;
  company_name_en: string;
  category_slugs: string[];
  contact_person: string;
  phone: string;
  whatsapp: string;
  email: string;
  website: string;
  address: string;
  description: string;
  latitude: number | null;
  longitude: number | null;
  submitter_email: string;
}

export type SubmitResult =
  | { ok: true; mode: 'supabase' | 'demo' }
  | { ok: false; error: string };

const DEMO_KEY = 'setkito-submissions';

/**
 * Submit a new business for admin approval.
 * - With Supabase configured: uploads the photo to the `submissions` storage
 *   bucket and inserts a row into `business_submissions` (status = 'pending').
 *   Admins review/approve in the Supabase dashboard (see supabase/schema.sql).
 * - Without Supabase (static demo): stores the submission in localStorage and
 *   returns mode 'demo' so the UI can explain it isn't persisted server-side.
 */
export async function submitBusiness(
  input: BusinessSubmissionInput,
  photo: File | null,
): Promise<SubmitResult> {
  if (isSupabaseConfigured && supabase) {
    try {
      let photo_url: string | null = null;
      if (photo) {
        const path = `pending/${Date.now()}-${sanitize(photo.name)}`;
        const { error: upErr } = await supabase.storage
          .from('sk-submissions')
          .upload(path, photo, { upsert: false });
        if (upErr) throw upErr;
        photo_url = supabase.storage.from('sk-submissions').getPublicUrl(path)
          .data.publicUrl;
      }
      const { error } = await supabase.from('sk_business_submissions').insert({
        ...input,
        photo_url,
        status: 'pending',
      });
      if (error) throw error;
      return { ok: true, mode: 'supabase' };
    } catch (e: any) {
      return { ok: false, error: e?.message ?? 'Submission failed' };
    }
  }

  // Demo fallback — persist locally so the contributor sees their entry.
  try {
    const photo_data = photo ? await fileToDataUrl(photo) : null;
    const existing = readDemo();
    existing.push({
      ...input,
      photo_data,
      status: 'pending',
      submitted_at: new Date().toISOString(),
    });
    localStorage.setItem(DEMO_KEY, JSON.stringify(existing));
    return { ok: true, mode: 'demo' };
  } catch (e: any) {
    return { ok: false, error: e?.message ?? 'Could not save locally' };
  }
}

function readDemo(): any[] {
  try {
    return JSON.parse(localStorage.getItem(DEMO_KEY) ?? '[]');
  } catch {
    return [];
  }
}

function sanitize(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-60);
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
