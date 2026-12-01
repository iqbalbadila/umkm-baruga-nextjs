import Link from 'next/link';
import type { Metadata } from 'next';
import AuthCard from '@/components/AuthCard';
import { RegisterForm } from '@/components/AuthForms';

export const metadata: Metadata = { title: 'Daftar Penjual' };

export default function RegisterPage() {
  return (
    <AuthCard
      title="Daftar Penjual"
      subtitle="Buat akun untuk memasarkan produk UMKM Anda."
      footer={<>Sudah punya akun? <Link href="/login" className="font-bold text-emerald-700 hover:underline">Login</Link></>}
    >
      <RegisterForm />
    </AuthCard>
  );
}
