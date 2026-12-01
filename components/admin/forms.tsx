'use client';

import { useActionState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Alert, Field, PhotoInput, SubmitButton, TextArea } from '@/components/Form';
import {
  adminCreateProduct,
  adminCreateStore,
  adminUpdateProduct,
  adminUpdateStore,
  createUserAccount,
  saveCategory,
  updateUserAccount,
} from '@/lib/actions/admin';
import { hhmm, photoUrl } from '@/lib/utils';
import type { Category, Product, Store } from '@/lib/types';

const card = 'space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8';
const input =
  'w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200';

function Select({ label, name, defaultValue, required, hint, children }: { label: string; name: string; defaultValue?: string | number; required?: boolean; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-bold text-slate-700">
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      <select name={name} required={required} defaultValue={defaultValue ?? ''} className={input}>
        {children}
      </select>
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

function Actions({ label, cancel }: { label: string; cancel: string }) {
  return (
    <div className="flex items-center gap-3 pt-2">
      <SubmitButton>{label}</SubmitButton>
      <Link href={cancel} className="rounded-2xl border border-slate-200 px-6 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50">
        Batal
      </Link>
    </div>
  );
}

/* ------------------------------ Pengguna ------------------------------ */

export function UserForm({ user }: { user?: { id: string; name: string; email: string } }) {
  const [state, action] = useActionState(user ? updateUserAccount.bind(null, user.id) : createUserAccount, undefined);
  return (
    <form action={action} className={card}>
      <Alert state={state} />
      <Field label="Nama" name="name" required defaultValue={user?.name} />
      <Field label="Email" name="email" type="email" required defaultValue={user?.email} autoComplete="off" />
      <Field
        label={user ? 'Password baru' : 'Password'}
        name="password"
        type="password"
        required={!user}
        autoComplete="new-password"
        hint={user ? 'Kosongkan jika tidak ingin mengganti password.' : 'Minimal 8 karakter. Email otomatis dianggap terverifikasi.'}
      />
      {!user && <p className="text-xs text-slate-500">Akun baru selalu berperan sebagai penjual. Role admin hanya bisa diberikan lewat SQL Editor Supabase.</p>}
      <Actions label={user ? 'Simpan perubahan' : 'Buat akun'} cancel="/admin/users" />
    </form>
  );
}

/* ------------------------------- Kategori ------------------------------- */

export function CategoryForm({ category }: { category?: Category }) {
  const [state, action] = useActionState(saveCategory, undefined);
  const ref = useRef<HTMLFormElement>(null);

  // Form tambah dikosongkan setelah berhasil
  useEffect(() => {
    if (state?.success && !category) ref.current?.reset();
  }, [state, category]);

  return (
    <form ref={ref} action={action} className="space-y-4">
      {category && <input type="hidden" name="id" value={category.id} />}
      <Alert state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nama kategori" name="name" required defaultValue={category?.name} />
        {category && <Field label="Slug (URL)" name="slug" defaultValue={category.slug} hint="Mengubah slug mengubah link /kategori/…" />}
      </div>
      <TextArea label="Deskripsi" name="description" rows={2} defaultValue={category?.description} />
      <SubmitButton>{category ? 'Simpan kategori' : 'Tambah kategori'}</SubmitButton>
    </form>
  );
}

/* --------------------------------- Toko --------------------------------- */

export function StoreAdminForm({ store, owners }: { store?: Store; owners?: { id: string; label: string }[] }) {
  const [state, action] = useActionState(store ? adminUpdateStore.bind(null, store.id) : adminCreateStore, undefined);
  return (
    <form action={action} className={card}>
      <Alert state={state} />

      {!store && (
        <Select label="Pemilik toko" name="user_id" required hint="Hanya pengguna yang belum punya toko.">
          <option value="" disabled>Pilih pengguna</option>
          {owners?.map((o) => (
            <option key={o.id} value={o.id}>{o.label}</option>
          ))}
        </Select>
      )}

      <Field label="Nama toko" name="store_name" required defaultValue={store?.store_name} />
      <TextArea label="Deskripsi toko" name="description" defaultValue={store?.description} />
      <Field label="Alamat" name="address" defaultValue={store?.address} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Nomor WhatsApp" name="whatsapp" type="tel" required defaultValue={store?.whatsapp} placeholder="08xxxxxxxxxx" />
        <Field label="Link Google Maps" name="google_maps" type="url" defaultValue={store?.google_maps} placeholder="https://maps.app.goo.gl/…" />
        <Field label="Desa" name="village" required defaultValue={store?.village ?? 'Desa Baruga'} />
        <Field label="Kabupaten" name="district" required defaultValue={store?.district ?? 'Kabupaten Bantaeng'} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Select label="Status di katalog" name="status" defaultValue={store?.status ?? 'aktif'} hint="Toko nonaktif disembunyikan dari pengunjung.">
          <option value="aktif">Aktif</option>
          <option value="nonaktif">Nonaktif</option>
        </Select>
        <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 sm:mt-7">
          <input type="checkbox" name="is_open" defaultChecked={store?.is_open ?? true} className="h-5 w-5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500" />
          <span className="text-sm font-bold text-slate-700">Toko sedang buka</span>
        </label>
        <Field label="Jam buka" name="open_time" type="time" defaultValue={hhmm(store?.open_time)} />
        <Field label="Jam tutup" name="close_time" type="time" defaultValue={hhmm(store?.close_time)} />
      </div>

      <fieldset className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
        <legend className="px-2 text-xs font-black uppercase tracking-wider text-amber-700">Statistik (koreksi manual)</legend>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Rating (0-5)" name="rating" type="number" min={0} step="0.1" defaultValue={store?.rating ?? 0} />
          <Field label="Jumlah rating" name="rating_count" type="number" min={0} defaultValue={store?.rating_count ?? 0} />
          <Field label="Jumlah dilihat" name="view_count" type="number" min={0} defaultValue={store?.view_count ?? 0} />
        </div>
      </fieldset>

      <PhotoInput label="Foto toko" current={photoUrl(store?.photo)} />
      <Actions label={store ? 'Simpan perubahan' : 'Buat toko'} cancel="/admin/stores" />
    </form>
  );
}

/* -------------------------------- Produk -------------------------------- */

export function ProductAdminForm({
  product,
  stores,
  categories,
  defaultStoreId,
}: {
  product?: Product;
  stores: { id: number; store_name: string }[];
  categories: Category[];
  defaultStoreId?: number;
}) {
  const [state, action] = useActionState(product ? adminUpdateProduct.bind(null, product.id) : adminCreateProduct, undefined);
  return (
    <form action={action} className={card}>
      <Alert state={state} />

      <div className="grid gap-5 sm:grid-cols-2">
        <Select label="Toko" name="store_id" required defaultValue={product?.store_id ?? defaultStoreId}>
          <option value="" disabled>Pilih toko</option>
          {stores.map((s) => (
            <option key={s.id} value={s.id}>{s.store_name}</option>
          ))}
        </Select>
        <Select label="Kategori" name="category_id" required defaultValue={product?.category_id}>
          <option value="" disabled>Pilih kategori</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </Select>
      </div>

      <Field label="Nama produk" name="product_name" required defaultValue={product?.product_name} />
      <TextArea label="Deskripsi" name="description" defaultValue={product?.description} />

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Harga (Rp)" name="price" type="number" min={0} step="any" defaultValue={product?.price} hint="Kosongkan jika harga ditanyakan ke penjual." />
        <Field label="Satuan" name="unit" defaultValue={product?.unit} placeholder="per kg, per buah, dll." />
        <Select label="Status stok" name="stock_status" defaultValue={product?.stock_status ?? 'tersedia'}>
          <option value="tersedia">Tersedia</option>
          <option value="kosong">Stok kosong</option>
        </Select>
        <Field label="Jumlah dilihat" name="view_count" type="number" min={0} defaultValue={product?.view_count ?? 0} />
      </div>

      <PhotoInput label="Foto produk" current={photoUrl(product?.photo)} />
      <Actions label={product ? 'Simpan perubahan' : 'Tambah produk'} cancel="/admin/products" />
    </form>
  );
}
