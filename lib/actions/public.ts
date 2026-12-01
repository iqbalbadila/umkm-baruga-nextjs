'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import type { ActionState } from '@/lib/types';

/** Beri rating toko. Satu browser hanya bisa menilai satu toko satu kali (cookie), seperti sesi Laravel. */
export async function rateStore(storeId: number, _: ActionState, formData: FormData): Promise<ActionState> {
  const rating = Number(formData.get('rating'));
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { error: 'Pilih rating 1 sampai 5 bintang.' };
  }

  const jar = await cookies();
  const key = `rated_store_${storeId}`;
  if (jar.get(key)) return { error: 'Anda sudah memberikan rating.' };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc('rate_store', { p_store_id: storeId, p_rating: rating });
  if (error || !data || (Array.isArray(data) && data.length === 0)) {
    return { error: 'Gagal memberikan rating.' };
  }

  jar.set(key, '1', { maxAge: 60 * 60 * 24 * 365, httpOnly: true, sameSite: 'lax', path: '/' });
  revalidatePath(`/toko/${storeId}`);
  return { success: 'Rating berhasil diberikan.' };
}
