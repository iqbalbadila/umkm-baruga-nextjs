import Link from 'next/link';
import Photo from './Photo';
import { formatNumber, formatRupiah } from '@/lib/utils';
import type { ProductWithRelations } from '@/lib/types';

export default function ProductCard({ product }: { product: ProductWithRelations }) {
  return (
    <Link
      href={`/produk/${product.id}`}
      className="group flex min-w-0 flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-xl"
    >
      <div className="relative aspect-square overflow-hidden bg-slate-100">
        <Photo path={product.photo} alt={product.product_name} className="transition duration-500 group-hover:scale-105" />
        <span className="absolute left-3 top-3 max-w-[70%] truncate rounded-full bg-white/90 px-3 py-1.5 text-[9px] font-black uppercase tracking-wider text-emerald-700 shadow-sm">
          {product.category?.name ?? 'Produk'}
        </span>
        <span className="absolute bottom-3 right-3 rounded-full bg-slate-950/80 px-3 py-1.5 text-[10px] font-black text-white">
          👁 {formatNumber(product.view_count)}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-3.5 sm:p-5">
        <h3 className="line-clamp-2 text-sm font-black leading-5 text-slate-950 sm:text-lg sm:leading-6">{product.product_name}</h3>
        <p className="mt-1.5 line-clamp-1 text-[10px] font-semibold text-slate-500 sm:text-xs">{product.store?.store_name ?? 'UMKM Desa Baruga'}</p>

        <div className="mt-auto pt-4">
          {product.price ? (
            <p className="text-sm font-black text-emerald-700 sm:text-lg">
              {formatRupiah(product.price)}
              {product.unit && <span className="text-[9px] font-semibold text-slate-400 sm:text-xs"> /{product.unit.replace(/^per\s+/i, '')}</span>}
            </p>
          ) : (
            <p className="text-[10px] font-bold text-slate-500 sm:text-xs">Hubungi penjual untuk harga</p>
          )}

          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
            {product.stock_status === 'tersedia' ? (
              <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-emerald-700">
                <span className="h-2 w-2 rounded-full bg-emerald-500" /> Tersedia
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-red-600">
                <span className="h-2 w-2 rounded-full bg-red-500" /> Stok kosong
              </span>
            )}
            <span className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-emerald-700">→</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
