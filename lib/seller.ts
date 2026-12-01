import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { Store } from '@/lib/types';

export async function getSeller() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const { data: store } = await supabase.from('stores').select('*').eq('user_id', user.id).maybeSingle<Store>();
  return { supabase, user, store };
}
