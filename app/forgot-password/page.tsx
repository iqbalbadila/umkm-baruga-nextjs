import Link from 'next/link';
import type { Metadata } from 'next';
import AuthCard from '@/components/AuthCard';
import { ForgotPasswordForm } from '@/components/AuthForms';

export const metadata: Metadata = { title: 'Lupa Password' };

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      title="Lupa password?"
      subtitle="Masukkan email Anda, kami kirim link untuk membuat password baru."
      footer={<Link href="/login" className="font-bold text-emerald-700 hover:underline">Kembali ke login</Link>}
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}
