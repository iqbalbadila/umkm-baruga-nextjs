import Link from 'next/link';
import Photo from './Photo';
import Stars from './Stars';
import { formatNumber } from '@/lib/utils';
import StoreStatusBadge from './StoreStatusBadge';
import type { Store } from '@/lib/types';

export default function StoreCard({ store }: { store: Store & { products_count?: number } }) {
  return (
    <Link
      href={`/toko/${store.id}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-xl"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
        <Photo path={store.photo} alt={store.store_name} sizes="(max-width: 768px) 100vw, 33vw" className="transition duration-500 group-hover:scale-105" />
        <div className="absolute left-3 top-3"><StoreStatusBadge store={store} /></div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-1 text-lg font-black text-slate-950">{store.store_name}</h3>
        <p className="mt-1 line-clamp-1 text-xs font-semibold text-slate-500">{store.address || `${store.village}, ${store.district}`}</p>
        <p className="mt-3 line-clamp-2 text-sm text-slate-600">{store.description}</p>
        <div className="mt-auto flex items-center justify-between pt-4 text-xs">
          <Stars rating={store.rating} count={store.rating_count} />
          <span className="font-bold text-slate-500">
            {store.products_count ?? 0} produk · 👁 {formatNumber(store.view_count)}
          </span>
        </div>
      </div>
    </Link>
  );
}
