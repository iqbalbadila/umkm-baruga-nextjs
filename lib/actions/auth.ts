'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient as createAdminClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import type { ActionState } from '@/lib/types';

const email = z.string().trim().toLowerCase().email('Email tidak valid').max(255);
const password = z.string().min(8, 'Password minimal 8 karakter').max(72);

function safeNext(value: FormDataEntryValue | null): string {
  const v = typeof value === 'string' ? value : '';
  return v.startsWith('/') && !v.startsWith('//') ? v : '/dashboard'; // /dashboard mengarahkan sesuai role
}

async function siteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '');
  const h = await headers();
  const host = h.get('x-forwarded-host') ?? h.get('host');
  const proto = h.get('x-forwarded-proto') ?? 'http';
  return `${proto}://${host}`;
}

export async function login(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = z.object({ email, password: z.string().min(1, 'Password wajib diisi') }).safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    return {
      error:
        error.code === 'email_not_confirmed'
          ? 'Email belum diverifikasi. Cek kotak masuk email Anda.'
          : 'Email atau password salah.',
    };
  }

  redirect(safeNext(formData.get('next')));
}

export async function register(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = z
    .object({
      name: z.string().trim().min(1, 'Nama wajib diisi').max(255),
      email,
      password,
      password_confirmation: z.string(),
    })
    .refine((d) => d.password === d.password_confirmation, {
      message: 'Konfirmasi password tidak cocok',
      path: ['password_confirmation'],
    })
    .safeParse({
      name: formData.get('name'),
      email: formData.get('email'),
      password: formData.get('password'),
      password_confirmation: formData.get('password_confirmation'),
    });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { name: parsed.data.name },
      emailRedirectTo: `${await siteUrl()}/auth/callback?next=/seller/dashboard`,
    },
  });

  if (error) {
    if (error.code === 'user_already_exists' || /already/i.test(error.message)) {
      return { error: 'Email sudah terdaftar.' };
    }
    return { error: error.message };
  }

  // Jika "Confirm email" aktif di Supabase, session belum ada sampai email diverifikasi
  if (!data.session) {
    return { success: 'Pendaftaran berhasil! Cek email Anda untuk verifikasi, lalu login.' };
  }

  redirect('/seller/dashboard');
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath('/', 'layout');
  redirect('/');
}

export async function forgotPassword(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = z.object({ email }).safeParse({ email: formData.get('email') });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${await siteUrl()}/auth/callback?next=/reset-password`,
  });
  if (error) return { error: error.message };

  return { success: 'Jika email terdaftar, link reset password sudah dikirim.' };
}

export async function resetPassword(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = z
    .object({ password, password_confirmation: z.string() })
    .refine((d) => d.password === d.password_confirmation, {
      message: 'Konfirmasi password tidak cocok',
      path: ['password_confirmation'],
    })
    .safeParse({
      password: formData.get('password'),
      password_confirmation: formData.get('password_confirmation'),
    });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: error.message };

  redirect('/dashboard');
}

export async function updateProfile(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = z.object({ name: z.string().trim().min(1, 'Nama wajib diisi').max(255), email }).safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { error: profileError } = await supabase.from('profiles').update({ name: parsed.data.name }).eq('id', user.id);
  if (profileError) return { error: 'Gagal menyimpan nama.' };

  let message = 'Profil berhasil diperbarui.';
  if (parsed.data.email !== user.email) {
    const { error } = await supabase.auth.updateUser({ email: parsed.data.email });
    if (error) return { error: error.message };
    message = 'Profil diperbarui. Cek email baru Anda untuk konfirmasi perubahan email.';
  }

  revalidatePath('/', 'layout');
  return { success: message };
}

export async function updatePassword(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = z
    .object({ current_password: z.string().min(1, 'Password saat ini wajib diisi'), password, password_confirmation: z.string() })
    .refine((d) => d.password === d.password_confirmation, {
      message: 'Konfirmasi password tidak cocok',
      path: ['password_confirmation'],
    })
    .safeParse({
      current_password: formData.get('current_password'),
      password: formData.get('password'),
      password_confirmation: formData.get('password_confirmation'),
    });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) redirect('/login');

  const check = await supabase.auth.signInWithPassword({ email: user.email, password: parsed.data.current_password });
  if (check.error) return { error: 'Password saat ini salah.' };

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: error.message };

  return { success: 'Password berhasil diubah.' };
}

export async function deleteAccount(_: ActionState, formData: FormData): Promise<ActionState> {
  const pwd = formData.get('password');
  if (typeof pwd !== 'string' || !pwd) return { error: 'Password wajib diisi.' };

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) return { error: 'Server belum dikonfigurasi (SUPABASE_SERVICE_ROLE_KEY).' };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) redirect('/login');

  const check = await supabase.auth.signInWithPassword({ email: user.email, password: pwd });
  if (check.error) return { error: 'Password salah.' };

  // Hapus file foto milik user (best effort)
  const folders = ['stores', 'products'];
  for (const f of folders) {
    const { data: files } = await supabase.storage.from('photos').list(`${user.id}/${f}`);
    if (files?.length) await supabase.storage.from('photos').remove(files.map((x) => `${user.id}/${f}/${x.name}`));
  }

  const admin = createAdminClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, serviceKey, {
    auth: { persistSession: false },
  });
  const { error } = await admin.auth.admin.deleteUser(user.id); // cascade: profile -> toko -> produk
  if (error) return { error: 'Gagal menghapus akun.' };

  await supabase.auth.signOut();
  redirect('/');
}
