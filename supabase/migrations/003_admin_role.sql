-- =====================================================================
-- UMKM Baruga  -  ROLE ADMIN
-- Jalankan di: Supabase Dashboard > SQL Editor > New query > Run
-- Aman dijalankan berulang kali (idempotent).
-- =====================================================================

-- ---------- 1. Hanya boleh ada SATU admin ----------
-- Index unik parsial: baris dengan role = 'admin' maksimal satu.
-- Jika nanti ingin lebih dari satu admin, cukup:  drop index public.profiles_single_admin_idx;
create unique index if not exists profiles_single_admin_idx
  on public.profiles ((role))
  where role = 'admin';

-- ---------- 2. Role HANYA bisa diubah dari SQL Editor / dashboard Supabase ----------
-- Walaupun kode aplikasi (atau service key) bocor/bermasalah, role tidak bisa dinaikkan
-- lewat API. Hanya koneksi dengan role database postgres / supabase_admin yang boleh.
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
as $$
begin
  if current_user not in ('postgres', 'supabase_admin') then
    if tg_op = 'INSERT' and new.role <> 'penjual' then
      raise exception 'Role admin hanya bisa diberikan lewat SQL Editor Supabase.';
    elsif tg_op = 'UPDATE' and new.role is distinct from old.role then
      raise exception 'Role tidak bisa diubah lewat aplikasi/API.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_protect_role on public.profiles;
create trigger profiles_protect_role
  before insert or update on public.profiles
  for each row execute function public.protect_profile_role();

-- ---------- 3. Daftar pengguna + email (untuk halaman admin) ----------
-- Email ada di auth.users yang tidak bisa dibaca lewat API biasa,
-- jadi dibuka lewat fungsi yang HANYA bisa dipakai admin.
create or replace function public.admin_list_users()
returns table (
  id               uuid,
  email            text,
  name             text,
  role             text,
  created_at       timestamptz,
  last_sign_in_at  timestamptz,
  store_id         bigint,
  store_name       text
)
language plpgsql
stable
security definer
set search_path = public, auth
as $$
begin
  if not public.is_admin() then
    raise exception 'Hanya admin yang boleh mengakses data ini.' using errcode = '42501';
  end if;

  return query
  select p.id, u.email::text, p.name, p.role, p.created_at, u.last_sign_in_at, s.id, s.store_name
  from public.profiles p
  join auth.users u on u.id = p.id
  left join public.stores s on s.user_id = p.id
  order by p.created_at desc;
end;
$$;

revoke all on function public.admin_list_users() from public, anon;
grant execute on function public.admin_list_users() to authenticated;

-- ---------- 4. Cara menjadikan SATU user sebagai admin ----------
-- (a) Buat/daftarkan akun biasa dulu (lewat /register atau Authentication > Users > Add user).
-- (b) Jalankan SALAH SATU query berikut di SQL Editor (ganti emailnya):
--
--   update public.profiles
--      set role = 'admin'
--    where id = (select id from auth.users where email = 'emailkamu@gmail.com');
--
-- Mengganti admin (karena hanya boleh satu, turunkan yang lama dulu):
--
--   update public.profiles set role = 'penjual' where role = 'admin';
--   update public.profiles set role = 'admin'
--    where id = (select id from auth.users where email = 'admin.baru@gmail.com');
--
-- Cek siapa admin sekarang:
--
--   select p.id, u.email, p.name, p.role
--     from public.profiles p join auth.users u on u.id = p.id
--    where p.role = 'admin';
