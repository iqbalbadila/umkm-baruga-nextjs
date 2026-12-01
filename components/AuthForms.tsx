'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { deleteAccount, forgotPassword, login, register, resetPassword, updatePassword, updateProfile } from '@/lib/actions/auth';
import { Alert, Field, SubmitButton } from './Form';

export function LoginForm({ next }: { next?: string }) {
  const [state, action] = useActionState(login, undefined);
  return (
    <form action={action} className="space-y-5">
      <Alert state={state} />
      {next && <input type="hidden" name="next" value={next} />}
      <Field label="Email" name="email" type="email" required autoComplete="email" />
      <Field label="Password" name="password" type="password" required autoComplete="current-password" />
      <div className="text-right">
        <Link href="/forgot-password" className="text-sm font-bold text-emerald-700 hover:underline">Lupa password?</Link>
      </div>
      <SubmitButton className="w-full" pending="Masuk…">Login</SubmitButton>
    </form>
  );
}

export function RegisterForm() {
  const [state, action] = useActionState(register, undefined);
  return (
    <form action={action} className="space-y-5">
      <Alert state={state} />
      <Field label="Nama" name="name" required autoComplete="name" />
      <Field label="Email" name="email" type="email" required autoComplete="email" />
      <Field label="Password" name="password" type="password" required autoComplete="new-password" hint="Minimal 8 karakter." />
      <Field label="Konfirmasi password" name="password_confirmation" type="password" required autoComplete="new-password" />
      <SubmitButton className="w-full" pending="Mendaftar…">Daftar</SubmitButton>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action] = useActionState(forgotPassword, undefined);
  return (
    <form action={action} className="space-y-5">
      <Alert state={state} />
      <Field label="Email" name="email" type="email" required autoComplete="email" />
      <SubmitButton className="w-full" pending="Mengirim…">Kirim link reset password</SubmitButton>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, action] = useActionState(resetPassword, undefined);
  return (
    <form action={action} className="space-y-5">
      <Alert state={state} />
      <Field label="Password baru" name="password" type="password" required autoComplete="new-password" hint="Minimal 8 karakter." />
      <Field label="Konfirmasi password baru" name="password_confirmation" type="password" required autoComplete="new-password" />
      <SubmitButton className="w-full">Simpan password baru</SubmitButton>
    </form>
  );
}

export function ProfileForm({ name, email }: { name: string; email: string }) {
  const [state, action] = useActionState(updateProfile, undefined);
  return (
    <form action={action} className="space-y-5">
      <Alert state={state} />
      <Field label="Nama" name="name" required defaultValue={name} />
      <Field label="Email" name="email" type="email" required defaultValue={email} />
      <SubmitButton>Simpan</SubmitButton>
    </form>
  );
}

export function PasswordForm() {
  const [state, action] = useActionState(updatePassword, undefined);
  return (
    <form action={action} className="space-y-5">
      <Alert state={state} />
      <Field label="Password saat ini" name="current_password" type="password" required autoComplete="current-password" />
      <Field label="Password baru" name="password" type="password" required autoComplete="new-password" />
      <Field label="Konfirmasi password baru" name="password_confirmation" type="password" required autoComplete="new-password" />
      <SubmitButton>Ubah password</SubmitButton>
    </form>
  );
}

export function DeleteAccountForm() {
  const [state, action] = useActionState(deleteAccount, undefined);
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm('Akun, toko, dan semua produk akan dihapus permanen. Lanjutkan?')) e.preventDefault();
      }}
      className="space-y-5"
    >
      <Alert state={state} />
      <Field label="Masukkan password untuk konfirmasi" name="password" type="password" required autoComplete="current-password" />
      <SubmitButton className="!bg-red-600 hover:!bg-red-700" pending="Menghapus…">Hapus akun</SubmitButton>
    </form>
  );
}
