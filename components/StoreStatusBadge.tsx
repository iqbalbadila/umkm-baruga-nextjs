import { getStoreStatus, type StoreHours } from '@/lib/utils';

export default function StoreStatusBadge({ store, showNote = false }: { store: StoreHours; showNote?: boolean }) {
  const s = getStoreStatus(store);
  return (
    <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
      <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-black uppercase tracking-wider ${s.isOpen ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
        <span className={`h-2 w-2 rounded-full ${s.isOpen ? 'bg-emerald-500' : 'bg-red-500'}`} />
        {s.label}
      </span>
      {showNote && s.note && <span className="text-xs font-semibold text-slate-500">{s.note}</span>}
    </span>
  );
}
