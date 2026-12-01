# UMKM Baruga — Next.js + Supabase

Migrasi dari Laravel (Livewire/Blade + SQLite/MySQL) ke **Next.js 15 (App Router) + Supabase** (Postgres, Auth, Storage).

## 1. Siapkan Supabase
1. Buat project di https://supabase.com.
2. **SQL Editor** → jalankan berurutan:
   1. `supabase/migrations/001_schema.sql` — tabel, trigger, fungsi, RLS, bucket foto
   2. `supabase/migrations/002_seed_data.sql` — data lama (2 user, 3 kategori, 1 toko, 1 produk)
3. **Authentication → URL Configuration**: isi *Site URL* (`http://localhost:3000` saat lokal, domain Anda saat deploy) dan tambahkan `…/auth/callback` ke *Redirect URLs*.
4. **Authentication → Providers → Email**: nyalakan/matikan *Confirm email* sesuai selera. Jika aktif, pendaftar baru harus klik link di email dulu.

## 2. Jalankan aplikasi
```bash
npm install
cp .env.example .env.local     # isi URL, anon key, service role key dari Project Settings > API
npm run migrate:photos         # upload 2 foto lama ke Supabase Storage
npm run dev                    # http://localhost:3000
```

Taruh aset di `public/images/`: `logo.png`, `hero-1.jpg` … `hero-4.jpg` (tidak ikut di zip; tanpa file ini tampil huruf “B” dan latar polos).

## 3. Akun lama
Password lama tetap berlaku (hash bcrypt dipindahkan). Admin: `admin@baruga.test`. Email ditandai sudah terverifikasi.

## Peta Laravel → Next.js
| Laravel | Next.js |
|---|---|
| `/`, `/toko`, `/toko/{id}`, `/produk/{id}`, `/kategori/{slug}` | `app/page.tsx`, `app/toko`, `app/produk`, `app/kategori` |
| `/seller/*` | `app/seller/*` (dashboard, toko, produk, create, edit) |
| Breeze auth | `app/login`, `register`, `forgot-password`, `reset-password`, `auth/callback` (Supabase Auth) |
| Controller + FormRequest | Server Actions + Zod (`lib/actions/*`) |
| Eloquent | `@supabase/ssr` + `lib/queries.ts` |
| `storage/app/public` | Supabase Storage bucket `photos` |
| `increment('view_count')`, rating | fungsi SQL `increment_*_view`, `rate_store` |

## Tes
- `npm run typecheck` · `npm run build`
- `npm run test:sql` — menjalankan SQL + tes keamanan RLS di Postgres in-memory.
