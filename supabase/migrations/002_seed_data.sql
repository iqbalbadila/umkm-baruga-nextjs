-- =====================================================================
-- UMKM Baruga  -  Data lama dari umkm_baruga.sql (MariaDB) -> Supabase
-- Jalankan SETELAH 001_schema.sql
-- =====================================================================
-- Catatan:
--  * Password bcrypt Laravel dipindahkan apa adanya ($2y$ -> $2a$), jadi user lama
--    tetap bisa login dengan password lama.
--  * Email ditandai sudah terverifikasi supaya bisa langsung login.
--  * ID user lama (1, 2) diganti UUID: 1 = 81df22b3-aa29-42ba-b998-0105aed5e7f4 (fari), 2 = 4cbfb22c-9314-4e92-917a-43df3ecf1cdf (admin).
--  * Foto disimpan di bucket "photos" dengan path <user_uuid>/stores|products/<file>.
--    Upload file fotonya dengan: npm run migrate:photos

begin;

-- ---------- USERS (auth.users + auth.identities) ----------
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change, email_change_token_new
) values
('00000000-0000-0000-0000-000000000000', '81df22b3-aa29-42ba-b998-0105aed5e7f4', 'authenticated', 'authenticated',
 'muhfarihinmushawwir10@gmail.com', '$2a$12$gPMnoStOTQ5nGyneF2fPYeFz1CEoWHRO9kqv9hMvX.T2M4VCdVgRu', now(),
 '{"provider":"email","providers":["email"]}', '{"name":"fari"}',
 '2026-07-12 22:15:55+00', '2026-07-12 22:15:55+00', '', '', '', ''),
('00000000-0000-0000-0000-000000000000', '4cbfb22c-9314-4e92-917a-43df3ecf1cdf', 'authenticated', 'authenticated',
 'admin@baruga.test', '$2a$12$42vvbZzvbM2h2YjyrOEYGei4f/VdSY8UmbKcyRVT2OJFdl1hpaWIO', now(),
 '{"provider":"email","providers":["email"]}', '{"name":"Admin UMKM Baruga"}',
 '2026-07-12 22:30:47+00', '2026-07-12 22:30:47+00', '', '', '', '');

insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select id::text, id, jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true),
       'email', now(), created_at, updated_at
from auth.users
where id in ('81df22b3-aa29-42ba-b998-0105aed5e7f4', '4cbfb22c-9314-4e92-917a-43df3ecf1cdf');

-- Trigger handle_new_user sudah membuat profile ('penjual'); jadikan user 2 admin
update public.profiles set role = 'admin' where id = '4cbfb22c-9314-4e92-917a-43df3ecf1cdf';

-- ---------- CATEGORIES ----------
insert into public.categories (id, name, slug, description, created_at, updated_at) values
(1, 'Batu Bata', 'batu-bata', 'Produk batu bata lokal untuk kebutuhan pembangunan rumah, pagar, dan bangunan masyarakat.', '2026-07-12 22:30:46+00', '2026-07-12 22:30:46+00'),
(2, 'Batako', 'batako', 'Produk batako dari para usaha lokal untuk kebutuhan material konstruksi.', '2026-07-12 22:30:46+00', '2026-07-12 22:30:46+00'),
(3, 'Rumput Laut', 'rumput-laut', 'Produk unggulan masyarakat pesisir Desa Baruga yang dapat dipasarkan secara lebih luas.', '2026-07-12 22:30:46+00', '2026-07-12 22:30:46+00');

-- ---------- STORES ----------
insert into public.stores (id, user_id, store_name, description, address, google_maps, village, district, whatsapp, photo, status, rating, rating_count, view_count, created_at, updated_at) values
(1, '81df22b3-aa29-42ba-b998-0105aed5e7f4', 'Toko Blac', 'Kami menjual rumput laut kering', 'Jl Poros Bantaeng-Bulukumba', 'https://maps.app.goo.gl/7KMGaQUrJg3xRjTE9', 'Desa Baruga', 'Kabupaten Bantaeng', '08579872905',
 '81df22b3-aa29-42ba-b998-0105aed5e7f4/stores/BURhMqlgpvKvOF8GDvIElYTt28gBJ26vAFmNr0o5.jpg', 'aktif', 5.0, 1, 61, '2026-07-12 22:25:41+00', '2026-07-12 23:43:58+00');

-- ---------- PRODUCTS ----------
insert into public.products (id, store_id, category_id, product_name, description, price, unit, photo, stock_status, view_count, created_at, updated_at) values
(1, 1, 3, 'Rumput laut kering', 'Rumput laut kering', 3000.00, 'per kg',
 '81df22b3-aa29-42ba-b998-0105aed5e7f4/products/fVf9FD8KLb2pSrSXFmj0aK9nD3rla49xkmNRv1Lj.jpg', 'tersedia', 121, '2026-07-12 22:35:40+00', '2026-07-12 23:43:34+00');

-- ---------- Sinkronkan counter ID supaya insert berikutnya tidak bentrok ----------
select setval(pg_get_serial_sequence('public.categories', 'id'), (select coalesce(max(id), 1) from public.categories));
select setval(pg_get_serial_sequence('public.stores', 'id'),     (select coalesce(max(id), 1) from public.stores));
select setval(pg_get_serial_sequence('public.products', 'id'),   (select coalesce(max(id), 1) from public.products));

commit;
