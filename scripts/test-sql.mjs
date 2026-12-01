// Menjalankan 001 + 002 di Postgres in-memory (PGlite) dan menguji RLS. Jalankan: npm run test:sql
import { PGlite } from '@electric-sql/pglite';
import fs from 'node:fs';
import assert from 'node:assert/strict';

const db = new PGlite();
await db.exec(`
create role anon; create role authenticated; create role service_role;
create schema auth; create schema storage;
create table auth.users(instance_id uuid, id uuid primary key default gen_random_uuid(), aud text, role text, email text, encrypted_password text, email_confirmed_at timestamptz, raw_app_meta_data jsonb, raw_user_meta_data jsonb, created_at timestamptz, updated_at timestamptz, confirmation_token text, recovery_token text, email_change text, email_change_token_new text);
create table auth.identities(provider_id text, user_id uuid, identity_data jsonb, provider text, last_sign_in_at timestamptz, created_at timestamptz, updated_at timestamptz);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true),'')::uuid $$;
create table storage.buckets(id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects(id uuid default gen_random_uuid(), bucket_id text, name text);
alter table storage.objects enable row level security;
create function storage.foldername(name text) returns text[] language sql as $$ select string_to_array(name,'/') $$;
grant usage on schema auth, public, storage to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
`);
for (const f of ['001_schema.sql', '002_seed_data.sql']) await db.exec(fs.readFileSync(`supabase/migrations/${f}`, 'utf8'));

const q = async (s) => (await db.query(s)).rows;
const as = async (uid, sql) => {
  await db.exec(`set role ${uid ? 'authenticated' : 'anon'}; select set_config('request.jwt.claim.sub','${uid || ''}',false);`);
  try { return await q(sql); } catch (e) { return new Error(e.message); } finally { await db.exec('reset role'); }
};
const U1 = '81df22b3-aa29-42ba-b998-0105aed5e7f4', U2 = '4cbfb22c-9314-4e92-917a-43df3ecf1cdf';

assert.equal((await q('select count(*)::int c from products'))[0].c, 1);
assert.equal((await as(null, 'select id from products')).length, 1, 'anon boleh lihat produk toko aktif');
assert.ok((await as(null, 'select * from profiles')) instanceof Error, 'anon tidak boleh baca profiles');
assert.ok((await as(U1, `update profiles set role='admin' where id='${U1}'`)) instanceof Error, 'penjual tidak boleh jadi admin');
assert.ok((await as(U1, `update stores set view_count=9999 where id=1`)) instanceof Error, 'penjual tidak boleh ubah view_count');
assert.equal((await as(U1, `update stores set store_name='Toko Blac' where id=1 returning id`)).length, 1);
await db.exec(`insert into auth.users (id,email,raw_user_meta_data) values (gen_random_uuid(),'x@y.z','{"name":"Budi","role":"admin"}')`);
assert.equal((await q(`select role from profiles where name='Budi'`))[0].role, 'penjual', 'role signup selalu penjual');
const U3 = (await q(`select id from profiles where name='Budi'`))[0].id;
assert.equal((await as(U3, `update products set product_name='hack' where id=1 returning id`)).length, 0, 'user lain tidak bisa edit produk');
assert.ok((await as(U3, `insert into products(store_id,category_id,product_name) values (1,1,'x')`)) instanceof Error);
assert.equal((await as(null, `select * from rate_store(1,4)`))[0].rating_count, 2);
assert.ok((await as(null, `select * from rate_store(1,9)`)) instanceof Error);
await as(null, `select increment_product_view(1)`);
assert.equal((await q('select view_count from products'))[0].view_count, 122);
await db.exec(`update stores set status='nonaktif' where id=1`);
assert.equal((await as(null, 'select id from products')).length, 0, 'toko nonaktif tersembunyi');
assert.equal((await as(U1, 'select id from products')).length, 1, 'pemilik tetap melihat produknya');
assert.equal((await as(U2, 'select id from stores')).length, 1, 'admin melihat semua');
console.log('Semua tes SQL/RLS lulus ✅');
