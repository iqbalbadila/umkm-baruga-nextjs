'use server';

import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import type { AdminUserAttributes, SupabaseClient } from '@supabase/supabase-js';
import { requireAdmin } from '@/lib/auth';
import { PHOTO_BUCKET } from '@/lib/utils';
import type { ActionState } from '@/lib/types';

/**
 * SEMUA fungsi di file ini diawali requireAdmin().
 * Jangan tambahkan aksi di sini tanpa memanggilnya - server action bisa dipanggil langsung oleh siapa pun.
 */

type Db = SupabaseClient;

const MAX_PHOTO = 2 * 1024 * 1024;
const PHOTO_TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/* ------------------------------ helpers ------------------------------ */

function optionalText(v: FormDataEntryValue | null) {
  const s = typeof v === 'string' ? v.trim() : '';
  return s === '' ? null : s;
}

function refresh() {
  revalidatePath('/', 'layout');
}

async function uploadPhoto(
  db: Db,
  ownerId: string,
  folder: 'stores' | 'products',
  file: FormDataEntryValue | null,
): Promise<string | null | { error: string }> {
  if (!(file instanceof File) || file.size === 0) return null;
  const ext = PHOTO_TYPES[file.type];
  if (!ext) return { error: 'Foto harus berformat JPG, PNG, atau WEBP.' };
  if (file.size > MAX_PHOTO) return { error: 'Ukuran foto maksimal 2 MB.' };

  // Disimpan di folder milik pemilik toko, sama seperti upload penjual
  const path = `${ownerId}/${folder}/${randomUUID()}.${ext}`;
  const { error } = await db.storage.from(PHOTO_BUCKET).upload(path, file, { contentType: file.type });
  if (error) return { error: 'Gagal mengunggah foto.' };
  return path;
}

async function removePhotos(db: Db, paths: (string | null | undefined)[]) {
  const list = paths.filter((p): p is string => !!p);
  if (list.length) await db.storage.from(PHOTO_BUCKET).remove(list);
}

async function removeUserFiles(db: Db, userId: string) {
  for (const f of ['stores', 'products']) {
    const { data } = await db.storage.from(PHOTO_BUCKET).list(`${userId}/${f}`, { limit: 1000 });
    if (data?.length) await db.storage.from(PHOTO_BUCKET).remove(data.map((x) => `${userId}/${f}/${x.name}`));
  }
}

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

async function uniqueSlug(db: Db, base: string, exceptId?: number) {
  const root = base || 'kategori';
  let slug = root;
  for (let i = 2; ; i++) {
    let q = db.from('categories').select('id').eq('slug', slug);
    if (exceptId) q = q.neq('id', exceptId);
    const { data } = await q.maybeSingle();
    if (!data) return slug;
    slug = `${root}-${i}`;
  }
}

/* ------------------------------ PENGGUNA ------------------------------ */

const nameSchema = z.string().trim().min(1, 'Nama wajib diisi').max(255);
const emailSchema = z.string().trim().toLowerCase().email('Email tidak valid').max(255);
const passwordSchema = z.string().min(8, 'Password minimal 8 karakter').max(72);

/** Buat akun penjual baru. Role SELALU 'penjual' (trigger handle_new_user); admin hanya lewat SQL. */
export async function createUserAccount(_: ActionState, formData: FormData): Promise<ActionState> {
  const { db } = await requireAdmin();

  const parsed = z
    .object({ name: nameSchema, email: emailSchema, password: passwordSchema })
    .safeParse({ name: formData.get('name'), email: formData.get('email'), password: formData.get('password') });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { error } = await db.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
    user_metadata: { name: parsed.data.name },
  });
  if (error) return { error: /already|registered|exists/i.test(error.message) ? 'Email sudah terdaftar.' : error.message };

  refresh();
  redirect('/admin/users?success=dibuat');
}

export async function updateUserAccount(id: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const { db } = await requireAdmin();

  const { data: target } = await db.from('profiles').select('id').eq('id', id).maybeSingle();
  if (!target) return { error: 'Pengguna tidak ditemukan.' };

  const newPassword = optionalText(formData.get('password'));
  const parsed = z
    .object({ name: nameSchema, email: emailSchema, password: passwordSchema.nullable() })
    .safeParse({ name: formData.get('name'), email: formData.get('email'), password: newPassword });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const attrs: AdminUserAttributes = {
    email: parsed.data.email,
    email_confirm: true,
    user_metadata: { name: parsed.data.name },
  };
  if (parsed.data.password) attrs.password = parsed.data.password;

  const { error } = await db.auth.admin.updateUserById(id, attrs);
  if (error) return { error: /already|registered|exists/i.test(error.message) ? 'Email sudah dipakai akun lain.' : error.message };

  const { error: pErr } = await db.from('profiles').update({ name: parsed.data.name }).eq('id', id);
  if (pErr) return { error: 'Gagal menyimpan nama.' };

  refresh();
  redirect('/admin/users?success=diperbarui');
}

export async function deleteUserAccount(formData: FormData): Promise<void> {
  const { db, user } = await requireAdmin();

  const id = String(formData.get('id') ?? '');
  if (!z.string().uuid().safeParse(id).success) redirect('/admin/users');
  if (id === user.id) redirect('/admin/users?error=self');

  const { data: target } = await db.from('profiles').select('role').eq('id', id).maybeSingle();
  if (!target) redirect('/admin/users');
  if (target.role === 'admin') redirect('/admin/users?error=admin');

  await removeUserFiles(db, id);
  const { error } = await db.auth.admin.deleteUser(id); // cascade: profil -> toko -> produk

  refresh();
  redirect(error ? '/admin/users?error=gagal' : '/admin/users?success=dihapus');
}

/* ------------------------------ KATEGORI ------------------------------ */

const categorySchema = z.object({
  name: z.string().trim().min(2, 'Nama kategori minimal 2 karakter').max(50, 'Nama kategori maksimal 50 karakter'),
  description: z.string().max(500, 'Deskripsi maksimal 500 karakter').nullable(),
});

/** Tambah (tanpa id) atau ubah (dengan hidden input id) kategori. */
export async function saveCategory(_: ActionState, formData: FormData): Promise<ActionState> {
  const { db } = await requireAdmin();

  const id = Number(formData.get('id')) || null;
  const parsed = categorySchema.safeParse({
    name: formData.get('name'),
    description: optionalText(formData.get('description')),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const slug = await uniqueSlug(db, slugify(optionalText(formData.get('slug')) ?? parsed.data.name), id ?? undefined);

  const { error } = id
    ? await db.from('categories').update({ ...parsed.data, slug }).eq('id', id)
    : await db.from('categories').insert({ ...parsed.data, slug });
  if (error) return { error: 'Gagal menyimpan kategori.' };

  refresh();
  return { success: id ? 'Kategori diperbarui.' : 'Kategori ditambahkan.' };
}

export async function deleteCategory(formData: FormData): Promise<void> {
  const { db } = await requireAdmin();
  const id = Number(formData.get('id'));
  if (!Number.isInteger(id) || id <= 0) redirect('/admin/categories');

  const { error } = await db.from('categories').delete().eq('id', id);
  refresh();
  // 23503 = foreign key violation: masih dipakai produk (on delete restrict)
  if (error) redirect(`/admin/categories?error=${error.code === '23503' ? 'terpakai' : 'gagal'}`);
  redirect('/admin/categories?success=dihapus');
}

/* -------------------------------- TOKO -------------------------------- */

const storeSchema = z.object({
  store_name: z.string().trim().min(1, 'Nama toko wajib diisi').max(255),
  description: z.string().nullable(),
  address: z.string().max(255, 'Alamat maksimal 255 karakter').nullable(),
  google_maps: z.string().url('Link Google Maps harus berupa URL').max(1000).nullable(),
  whatsapp: z.string().trim().min(1, 'Nomor WhatsApp wajib diisi').max(30),
  village: z.string().trim().min(1, 'Desa wajib diisi').max(100),
  district: z.string().trim().min(1, 'Kabupaten wajib diisi').max(100),
  status: z.enum(['aktif', 'nonaktif'], 'Status tidak valid'),
  rating: z.coerce.number('Rating harus berupa angka').min(0, 'Rating 0-5').max(5, 'Rating 0-5'),
  rating_count: z.coerce.number('Jumlah rating harus berupa angka').int().min(0),
  view_count: z.coerce.number('Jumlah dilihat harus berupa angka').int().min(0),
  is_open: z.boolean(),
  open_time: z.string().regex(TIME, 'Format jam tidak valid').nullable(),
  close_time: z.string().regex(TIME, 'Format jam tidak valid').nullable(),
});

function parseStore(formData: FormData) {
  const parsed = storeSchema.safeParse({
    store_name: formData.get('store_name'),
    description: optionalText(formData.get('description')),
    address: optionalText(formData.get('address')),
    google_maps: optionalText(formData.get('google_maps')),
    whatsapp: formData.get('whatsapp'),
    village: formData.get('village'),
    district: formData.get('district'),
    status: formData.get('status'),
    rating: formData.get('rating') || 0,
    rating_count: formData.get('rating_count') || 0,
    view_count: formData.get('view_count') || 0,
    is_open: formData.get('is_open') === 'on',
    open_time: optionalText(formData.get('open_time')),
    close_time: optionalText(formData.get('close_time')),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message } as const;

  const v = parsed.data;
  if (!v.open_time !== !v.close_time) return { error: 'Isi jam buka dan jam tutup, atau kosongkan keduanya.' } as const;
  const whatsapp = v.whatsapp.replace(/\D/g, '');
  if (whatsapp.length < 8) return { error: 'Nomor WhatsApp tidak valid.' } as const;

  return { values: { ...v, whatsapp, rating: Math.round(v.rating * 10) / 10 } } as const;
}

export async function adminCreateStore(_: ActionState, formData: FormData): Promise<ActionState> {
  const { db } = await requireAdmin();

  const ownerId = String(formData.get('user_id') ?? '');
  if (!z.string().uuid().safeParse(ownerId).success) return { error: 'Pemilik toko wajib dipilih.' };

  const { data: owner } = await db.from('profiles').select('id').eq('id', ownerId).maybeSingle();
  if (!owner) return { error: 'Pemilik tidak ditemukan.' };
  const { data: existing } = await db.from('stores').select('id').eq('user_id', ownerId).maybeSingle();
  if (existing) return { error: 'Pengguna ini sudah memiliki toko (1 penjual = 1 toko).' };

  const parsed = parseStore(formData);
  if ('error' in parsed) return { error: parsed.error };

  const photo = await uploadPhoto(db, ownerId, 'stores', formData.get('photo'));
  if (photo && typeof photo === 'object') return { error: photo.error };

  const { error } = await db.from('stores').insert({ ...parsed.values, user_id: ownerId, photo });
  if (error) return { error: 'Gagal membuat toko.' };

  refresh();
  redirect('/admin/stores?success=dibuat');
}

export async function adminUpdateStore(id: number, _: ActionState, formData: FormData): Promise<ActionState> {
  const { db } = await requireAdmin();

  const { data: store } = await db.from('stores').select('id, user_id, photo').eq('id', id).maybeSingle();
  if (!store) return { error: 'Toko tidak ditemukan.' };

  const parsed = parseStore(formData);
  if ('error' in parsed) return { error: parsed.error };

  const photo = await uploadPhoto(db, store.user_id, 'stores', formData.get('photo'));
  if (photo && typeof photo === 'object') return { error: photo.error };

  const { error } = await db
    .from('stores')
    .update({ ...parsed.values, photo: (photo as string | null) ?? store.photo })
    .eq('id', id);
  if (error) return { error: 'Gagal memperbarui toko.' };

  if (photo) await removePhotos(db, [store.photo]);

  refresh();
  redirect('/admin/stores?success=diperbarui');
}

export async function adminDeleteStore(formData: FormData): Promise<void> {
  const { db } = await requireAdmin();
  const id = Number(formData.get('id'));
  if (!Number.isInteger(id) || id <= 0) redirect('/admin/stores');

  const { data: store } = await db.from('stores').select('photo, products(photo)').eq('id', id).maybeSingle();
  if (!store) redirect('/admin/stores');

  const { error } = await db.from('stores').delete().eq('id', id); // cascade ke produk
  if (!error) {
    const products = (store.products ?? []) as { photo: string | null }[];
    await removePhotos(db, [store.photo, ...products.map((p) => p.photo)]);
  }

  refresh();
  redirect(error ? '/admin/stores?error=gagal' : '/admin/stores?success=dihapus');
}

/* ------------------------------- PRODUK ------------------------------- */

const productSchema = z.object({
  store_id: z.coerce.number('Toko wajib dipilih').int().positive('Toko wajib dipilih'),
  category_id: z.coerce.number('Kategori wajib dipilih').int().positive('Kategori wajib dipilih'),
  product_name: z.string().trim().min(1, 'Nama produk wajib diisi').max(255),
  description: z.string().nullable(),
  price: z.preprocess(
    (v) => (v === null || v === '' ? null : Number(v)),
    z.number('Harga harus berupa angka').min(0, 'Harga tidak boleh negatif').nullable(),
  ),
  unit: z.string().max(50, 'Satuan maksimal 50 karakter').nullable(),
  stock_status: z.enum(['tersedia', 'kosong'], 'Status stok tidak valid'),
  view_count: z.coerce.number('Jumlah dilihat harus berupa angka').int().min(0),
});

function parseProduct(formData: FormData) {
  return productSchema.safeParse({
    store_id: formData.get('store_id'),
    category_id: formData.get('category_id'),
    product_name: formData.get('product_name'),
    description: optionalText(formData.get('description')),
    price: optionalText(formData.get('price')),
    unit: optionalText(formData.get('unit')),
    stock_status: formData.get('stock_status'),
    view_count: formData.get('view_count') || 0,
  });
}

async function storeOwner(db: Db, storeId: number) {
  const { data } = await db.from('stores').select('user_id').eq('id', storeId).maybeSingle();
  return data?.user_id as string | undefined;
}

export async function adminCreateProduct(_: ActionState, formData: FormData): Promise<ActionState> {
  const { db } = await requireAdmin();

  const parsed = parseProduct(formData);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const ownerId = await storeOwner(db, parsed.data.store_id);
  if (!ownerId) return { error: 'Toko tidak ditemukan.' };

  const photo = await uploadPhoto(db, ownerId, 'products', formData.get('photo'));
  if (photo && typeof photo === 'object') return { error: photo.error };

  const { error } = await db.from('products').insert({ ...parsed.data, photo });
  if (error) return { error: 'Gagal menambahkan produk.' };

  refresh();
  redirect('/admin/products?success=dibuat');
}

export async function adminUpdateProduct(id: number, _: ActionState, formData: FormData): Promise<ActionState> {
  const { db } = await requireAdmin();

  const { data: product } = await db.from('products').select('id, photo').eq('id', id).maybeSingle();
  if (!product) return { error: 'Produk tidak ditemukan.' };

  const parsed = parseProduct(formData);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const ownerId = await storeOwner(db, parsed.data.store_id);
  if (!ownerId) return { error: 'Toko tidak ditemukan.' };

  const photo = await uploadPhoto(db, ownerId, 'products', formData.get('photo'));
  if (photo && typeof photo === 'object') return { error: photo.error };

  const { error } = await db
    .from('products')
    .update({ ...parsed.data, photo: (photo as string | null) ?? product.photo })
    .eq('id', id);
  if (error) return { error: 'Gagal memperbarui produk.' };

  if (photo) await removePhotos(db, [product.photo]);

  refresh();
  redirect('/admin/products?success=diperbarui');
}

export async function adminDeleteProduct(formData: FormData): Promise<void> {
  const { db } = await requireAdmin();
  const id = Number(formData.get('id'));
  if (!Number.isInteger(id) || id <= 0) redirect('/admin/products');

  const { data: product } = await db.from('products').select('photo').eq('id', id).maybeSingle();
  if (!product) redirect('/admin/products');

  const { error } = await db.from('products').delete().eq('id', id);
  if (!error) await removePhotos(db, [product.photo]);

  refresh();
  redirect(error ? '/admin/products?error=gagal' : '/admin/products?success=dihapus');
}
