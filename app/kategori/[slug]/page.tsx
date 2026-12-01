import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { searchProducts } from '@/lib/queries';
import ProductCard from '@/components/ProductCard';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from('categories').select('name').eq('slug', slug).maybeSingle();
  return { title: data?.name ?? 'Kategori' };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: category } = await supabase.from('categories').select('*').eq('slug', slug).maybeSingle();
  if (!category) notFound();

  const { products } = await searchProducts(supabase, { categorySlug: slug });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-black text-slate-950">{category.name}</h1>
      {category.description && <p className="mt-2 max-w-3xl text-slate-600">{category.description}</p>}
      {products.length ? (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">{products.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      ) : (
        <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">Belum ada produk di kategori ini.</div>
      )}
    </div>
  );
}
