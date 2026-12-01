import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

const PROTECTED = ['/seller', '/profile', '/admin'];
const GUEST_ONLY = ['/login', '/register', '/forgot-password'];

const under = (path: string, base: string) => path === base || path.startsWith(base + '/');

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  // Jangan taruh kode lain antara createServerClient dan getUser()
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const redirectTo = (pathname: string, search = '') => {
    const url = request.nextUrl.clone();
    url.pathname = pathname;
    url.search = search;
    return NextResponse.redirect(url);
  };

  if (!user && PROTECTED.some((p) => under(path, p))) {
    return redirectTo('/login', `?next=${encodeURIComponent(path)}`);
  }

  // Routing berbasis role (query role hanya dijalankan untuk path yang relevan)
  if (user && (GUEST_ONLY.includes(path) || under(path, '/admin') || under(path, '/seller'))) {
    const { data } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle();
    const isAdmin = data?.role === 'admin';

    if (GUEST_ONLY.includes(path)) return redirectTo(isAdmin ? '/admin' : '/seller/dashboard');
    if (under(path, '/admin') && !isAdmin) return redirectTo('/seller/dashboard');
    if (under(path, '/seller') && isAdmin) return redirectTo('/admin');
  }

  return response;
}
