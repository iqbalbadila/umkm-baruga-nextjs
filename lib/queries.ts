import { createClient } from '@/lib/supabase/server';
import { cleanKeyword, one } from '@/lib/utils';
import type { Category, ProductWithRelations, Store } from '@/lib/types';

type Supabase = Awaited<ReturnType<typeof createClient>>;

type Row = Omit<ProductWithRelations, 'store' | 'category'> & {
  store: ProductWithRelations['store'] | ProductWithRelations['store'][];
  category: ProductWithRelations['category'] | ProductWithRelations['category'][];
};

function normalize(rows: Row[] | null): ProductWithRelations[] {
  return (rows ?? []).map((r) => ({ ...r, store: one(r.store), category: one(r.category) }));
}

export async function getCategoriesWithCount(supabase: Supabase) {
  const { data } = await supabase
    .from('categories')
    .select('*, products(count)')
    .order('name');

  return (data ?? []).map((c: Category & { products: { count: number }[] }) => ({
    ...c,
    products_count: c.products?.[0]?.count ?? 0,
  }));
}

export type SearchOptions = {
  keyword?: string;
  categorySlug?: string;
  order?: 'latest' | 'popular';
  onlyAvailable?: boolean;
  limit?: number;
  page?: number;
};

/**
 * Cari produk (hanya dari toko aktif - sudah dijaga RLS untuk pengunjung).
 * Cocok dengan nama produk, deskripsi, nama toko, atau nama kategori.
 */
export async function searchProducts(supabase: Supabase, opts: SearchOptions = {}) {
  const keyword = cleanKeyword(opts.keyword);
  const { order = 'latest', limit, page = 1 } = opts;

  let query = supabase
    .from('products')
    .select(
      '*, store:stores!inner(id, store_name, status, whatsapp, rating), category:categories(id, name, slug)',
      { count: 'exact' },
    )
    .eq('store.status', 'aktif');

  if (opts.onlyAvailable) query = query.eq('stock_status', 'tersedia');

  if (opts.categorySlug) {
    const { data: cat } = await supabase.from('categories').select('id').eq('slug', opts.categorySlug).maybeSingle();
    if (!cat) return { products: [] as ProductWithRelations[], count: 0 };
    query = query.eq('category_id', cat.id);
  }

  if (keyword) {
    const like = `%${keyword}%`;
    const [{ data: stores }, { data: cats }] = await Promise.all([
      supabase.from('stores').select('id').eq('status', 'aktif').ilike('store_name', like),
      supabase.from('categories').select('id').ilike('name', like),
    ]);
    const conditions = [`product_name.ilike.${like}`, `description.ilike.${like}`];
    if (stores?.length) conditions.push(`store_id.in.(${stores.map((s) => s.id).join(',')})`);
    if (cats?.length) conditions.push(`category_id.in.(${cats.map((c) => c.id).join(',')})`);
    query = query.or(conditions.join(','));
  }

  query =
    order === 'popular'
      ? query.order('view_count', { ascending: false }).order('created_at', { ascending: false })
      : query.order('created_at', { ascending: false });

  if (limit) {
    const from = (page - 1) * limit;
    query = query.range(from, from + limit - 1);
  }

  const { data, count } = await query;
  return { products: normalize(data as unknown as Row[]), count: count ?? 0 };
}

export async function searchStores(
  supabase: Supabase,
  opts: { keyword?: string; categorySlug?: string; limit?: number } = {},
) {
  const keyword = cleanKeyword(opts.keyword);

  let query = supabase
    .from('stores')
    .select('*, products(count)')
    .eq('status', 'aktif')
    .order('rating', { ascending: false })
    .order('rating_count', { ascending: false })
    .order('view_count', { ascending: false });

  if (keyword) {
    const like = `%${keyword}%`;
    query = query.or(`store_name.ilike.${like},description.ilike.${like},address.ilike.${like}`);
  }

  if (opts.categorySlug) {
    const { data: cat } = await supabase.from('categories').select('id').eq('slug', opts.categorySlug).maybeSingle();
    if (!cat) return [];
    const { data: prods } = await supabase.from('products').select('store_id').eq('category_id', cat.id);
    const ids = Array.from(new Set((prods ?? []).map((p) => p.store_id)));
    if (!ids.length) return [];
    query = query.in('id', ids);
  }

  if (opts.limit) query = query.limit(opts.limit);

  const { data } = await query;
  return (data ?? []).map((s: Store & { products: { count: number }[] }) => ({
    ...s,
    products_count: s.products?.[0]?.count ?? 0,
  }));
}

export async function getStats(supabase: Supabase) {
  const [cats, stores, products, productViews, storeViews] = await Promise.all([
    supabase.from('categories').select('*', { count: 'exact', head: true }),
    supabase.from('stores').select('*', { count: 'exact', head: true }).eq('status', 'aktif'),
    supabase.from('products').select('*', { count: 'exact', head: true }),
    supabase.from('products').select('view_count'),
    supabase.from('stores').select('view_count').eq('status', 'aktif'),
  ]);

  const sum = (rows: { view_count: number }[] | null) => (rows ?? []).reduce((a, r) => a + Number(r.view_count), 0);

  return {
    totalCategories: cats.count ?? 0,
    totalStores: stores.count ?? 0,
    totalProducts: products.count ?? 0,
    totalProductViews: sum(productViews.data),
    totalStoreViews: sum(storeViews.data),
  };
}
