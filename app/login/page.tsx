import Link from 'next/link';
import type { Metadata } from 'next';
import AuthCard from '@/components/AuthCard';
import { LoginForm } from '@/components/AuthForms';

export const metadata: Metadata = { title: 'Login' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  return (
    <AuthCard
      title="Login Penjual"
      subtitle="Masuk untuk mengelola toko dan produk Anda."
      footer={<>Belum punya akun? <Link href="/register" className="font-bold text-emerald-700 hover:underline">Daftar</Link></>}
    >
      {error && <p className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">Link tidak valid atau sudah kedaluwarsa. Silakan coba lagi.</p>}
      <LoginForm next={next} />
    </AuthCard>
  );
}
