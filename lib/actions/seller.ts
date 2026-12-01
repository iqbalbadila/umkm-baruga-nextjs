'use server';

import { randomUUID } from 'node:crypto';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { PHOTO_BUCKET } from '@/lib/utils';
import type { ActionState } from '@/lib/types';

const MAX_PHOTO = 2 * 1024 * 1024;
const TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  return { supabase, user };
}

function optionalText(v: FormDataEntryValue | null) {
  const s = typeof v === 'string' ? v.trim() : '';
  return s === '' ? null : s;
}

/** Validasi + upload foto. Mengembalikan path baru, null jika tidak ada file, atau {error}. */
async function uploadPhoto(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  folder: 'stores' | 'products',
  file: FormDataEntryValue | null,
): Promise<string | null | { error: string }> {
  if (!(file instanceof File) || file.size === 0) return null;
  const ext = TYPES[file.type];
  if (!ext) return { error: 'Foto harus berformat JPG, PNG, atau WEBP.' };
  if (file.size > MAX_PHOTO) return { error: 'Ukuran foto maksimal 2 MB.' };

  const path = `${userId}/${folder}/${randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(PHOTO_BUCKET).upload(path, file, { contentType: file.type });
  if (error) return { error: 'Gagal mengunggah foto.' };
  return path;
}

async function removePhoto(supabase: Awaited<ReturnType<typeof createClient>>, userId: string, path: string | null) {
  if (path && path.startsWith(`${userId}/`)) {
    await supabase.storage.from(PHOTO_BUCKET).remove([path]);
  }
}

/* ------------------------------ TOKO ------------------------------ */

const storeSchema = z.object({
  store_name: z.string().trim().min(1, 'Nama toko wajib diisi').max(255),
  description: z.string().nullable(),
  address: z.string().max(255, 'Alamat maksimal 255 karakter').nullable(),
  whatsapp: z.string().trim().min(1, 'Nomor WhatsApp wajib diisi').max(30),
  google_maps: z.string().url('Link Google Maps harus berupa URL').max(1000).nullable(),
});

export async function saveStore(_: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, user } = await requireUser();

  const parsed = storeSchema.safeParse({
    store_name: formData.get('store_name'),
    description: optionalText(formData.get('description')),
    address: optionalText(formData.get('address')),
    whatsapp: formData.get('whatsapp'),
    google_maps: optionalText(formData.get('google_maps')),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { data: existing } = await supabase.from('stores').select('id, photo').eq('user_id', user.id).maybeSingle();

  const uploaded = await uploadPhoto(supabase, user.id, 'stores', formData.get('photo'));
  if (uploaded && typeof uploaded === 'object') return { error: uploaded.error };

  const values = {
    ...parsed.data,
    whatsapp: parsed.data.whatsapp.replace(/\D/g, ''),
    village: 'Desa Baruga',
    district: 'Kabupaten Bantaeng',
    status: 'aktif' as const,
    photo: (uploaded as string | null) ?? existing?.photo ?? null,
  };

  if (values.whatsapp.length < 8) return { error: 'Nomor WhatsApp tidak valid.' };

  const { error } = existing
    ? await supabase.from('stores').update(values).eq('id', existing.id)
    : await supabase.from('stores').insert({ ...values, user_id: user.id });

  if (error) return { error: 'Gagal menyimpan profil toko.' };

  if (uploaded && existing?.photo) await removePhoto(supabase, user.id, existing.photo);

  revalidatePath('/', 'layout');
  return { success: 'Profil toko berhasil disimpan.' };
}

/* ----------------------------- PRODUK ----------------------------- */

const productSchema = z.object({
  category_id: z.number().int().positive('Kategori wajib dipilih'),
  product_name: z.string().trim().min(1, 'Nama produk wajib diisi').max(255),
  description: z.string().nullable(),
  price: z.preprocess(
    (v) => (v === null || v === '' ? null : Number(v)),
    z.number('Harga harus berupa angka').min(0, 'Harga tidak boleh negatif').nullable(),
  ),
  unit: z.string().max(50, 'Satuan maksimal 50 karakter').nullable(),
  stock_status: z.enum(['tersedia', 'kosong'], 'Status stok tidak valid'),
});

/** Dropdown kategori: ID yang ada, atau "new" + teks kategori kustom (dibuat lewat fungsi SQL). */
async function resolveCategory(
  supabase: Awaited<ReturnType<typeof createClient>>,
  formData: FormData,
): Promise<{ id: number } | { error: string }> {
  const raw = String(formData.get('category_id') ?? '');
  if (raw !== 'new') {
    const id = Number(raw);
    return Number.isInteger(id) && id > 0 ? { id } : { error: 'Kategori wajib dipilih' };
  }

  const name = String(formData.get('new_category') ?? '').trim();
  if (name.length < 2 || name.length > 50) return { error: 'Nama kategori baru harus 2-50 karakter.' };

  const { data, error } = await supabase.rpc('get_or_create_category', { p_name: name });
  if (error || typeof data !== 'number') return { error: 'Gagal membuat kategori baru.' };
  return { id: data };
}

function parseProduct(formData: FormData, categoryId: number) {
  const rawStock = String(formData.get('stock_status') ?? '').toLowerCase();
  return productSchema.safeParse({
    category_id: categoryId,
    product_name: formData.get('product_name'),
    description: optionalText(formData.get('description')),
    price: optionalText(formData.get('price')),
    unit: optionalText(formData.get('unit')),
    // sama seperti Laravel: "tidak tersedia" dianggap "kosong"
    stock_status: rawStock === 'tidak tersedia' || rawStock === 'tidak_tersedia' ? 'kosong' : rawStock,
  });
}

export async function createProduct(_: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, user } = await requireUser();

  const { data: store } = await supabase.from('stores').select('id').eq('user_id', user.id).maybeSingle();
  if (!store) redirect('/seller/toko?error=toko');

  const category = await resolveCategory(supabase, formData);
  if ('error' in category) return { error: category.error };

  const parsed = parseProduct(formData, category.id);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const uploaded = await uploadPhoto(supabase, user.id, 'products', formData.get('photo'));
  if (uploaded && typeof uploaded === 'object') return { error: uploaded.error };

  const { error } = await supabase
    .from('products')
    .insert({ ...parsed.data, store_id: store.id, photo: uploaded as string | null });
  if (error) return { error: 'Gagal menambahkan produk.' };

  revalidatePath('/', 'layout');
  redirect('/seller/produk?success=dibuat');
}

export async function updateProduct(id: number, _: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, user } = await requireUser();

  // RLS memastikan hanya produk milik toko sendiri yang ditemukan
  const { data: product } = await supabase.from('products').select('id, photo').eq('id', id).maybeSingle();
  if (!product) return { error: 'Produk tidak ditemukan atau bukan milik Anda.' };

  const category = await resolveCategory(supabase, formData);
  if ('error' in category) return { error: category.error };

  const parsed = parseProduct(formData, category.id);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const uploaded = await uploadPhoto(supabase, user.id, 'products', formData.get('photo'));
  if (uploaded && typeof uploaded === 'object') return { error: uploaded.error };

  const { error } = await supabase
    .from('products')
    .update({ ...parsed.data, photo: (uploaded as string | null) ?? product.photo })
    .eq('id', id);
  if (error) return { error: 'Gagal memperbarui produk.' };

  if (uploaded && product.photo) await removePhoto(supabase, user.id, product.photo);

  revalidatePath('/', 'layout');
  redirect('/seller/produk?success=diperbarui');
}

export async function deleteProduct(formData: FormData) {
  const { supabase, user } = await requireUser();
  const id = Number(formData.get('id'));
  if (!Number.isInteger(id)) redirect('/seller/produk');

  const { data: product } = await supabase.from('products').select('id, photo').eq('id', id).maybeSingle();
  if (product) {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (!error) await removePhoto(supabase, user.id, product.photo);
  }

  revalidatePath('/', 'layout');
  redirect('/seller/produk?success=dihapus');
}

/* ------------------------- JAM BUKA / TUTUP ------------------------- */

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Simpan saklar buka/tutup + jam buka & jam tutup. */
export async function saveStoreHours(_: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, user } = await requireUser();

  const open = optionalText(formData.get('open_time'));
  const close = optionalText(formData.get('close_time'));

  if ((open && !close) || (!open && close)) return { error: 'Isi jam buka dan jam tutup, atau kosongkan keduanya.' };
  if ((open && !TIME.test(open)) || (close && !TIME.test(close))) return { error: 'Format jam tidak valid.' };

  const { data, error } = await supabase
    .from('stores')
    .update({ is_open: formData.get('is_open') === 'on', open_time: open, close_time: close })
    .eq('user_id', user.id)
    .select('id');

  if (error || !data?.length) return { error: 'Gagal menyimpan jam buka. Pastikan profil toko sudah dilengkapi.' };

  revalidatePath('/', 'layout');
  return { success: 'Jam buka toko berhasil disimpan.' };
}

/** Tombol cepat: balik status buka <-> tutup sementara. */
export async function toggleStoreOpen() {
  const { supabase, user } = await requireUser();

  const { data: store } = await supabase.from('stores').select('id, is_open').eq('user_id', user.id).maybeSingle();
  if (store) {
    await supabase.from('stores').update({ is_open: !store.is_open }).eq('id', store.id);
  }
  revalidatePath('/', 'layout');
}