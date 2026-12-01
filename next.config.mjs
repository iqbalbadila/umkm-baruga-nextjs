const supabase = (() => {
  try {
    const u = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? '');
    return { protocol: u.protocol.replace(':', ''), hostname: u.hostname, port: u.port };
  } catch {
    return null;
  }
})();

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Mengizinkan foto dari Supabase Storage (cloud maupun Supabase CLI lokal)
    remotePatterns: supabase ? [{ ...supabase, pathname: '/storage/v1/object/public/**' }] : [],
  },
  experimental: {
    serverActions: { bodySizeLimit: '4mb' },
  },
};

export default nextConfig;
