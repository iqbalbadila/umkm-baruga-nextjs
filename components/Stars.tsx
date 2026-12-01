export default function Stars({ rating, count, size = 'sm' }: { rating: number; count?: number; size?: 'sm' | 'md' }) {
  const r = Number(rating) || 0;
  const px = size === 'md' ? 'h-5 w-5' : 'h-4 w-4';
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="inline-flex">
        {[1, 2, 3, 4, 5].map((i) => (
          <svg key={i} className={`${px} ${i <= Math.round(r) ? 'text-amber-400' : 'text-slate-300'}`} viewBox="0 0 20 20" fill="currentColor">
            <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.8 4.8 17.6l1-5.8L1.5 7.7l5.9-.9L10 1.5z" />
          </svg>
        ))}
      </span>
      <span className="text-xs font-bold text-slate-600">
        {r.toFixed(1)}
        {count !== undefined && <span className="font-medium text-slate-400"> ({count})</span>}
      </span>
    </span>
  );
}
