import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import AuthCard from '@/components/AuthCard';
import { ResetPasswordForm } from '@/components/AuthForms';

export const metadata: Metadata = { title: 'Reset Password' };

export default async function ResetPasswordPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/forgot-password');

  return (
    <AuthCard title="Buat password baru">
      <ResetPasswordForm />
    </AuthCard>
  );
}
