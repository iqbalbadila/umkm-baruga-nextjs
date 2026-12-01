export const PHOTO_BUCKET = 'photos';

export function photoUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return `${base}/storage/v1/object/public/${PHOTO_BUCKET}/${path.replace(/^\/+/, '')}`;
}

export function formatRupiah(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === '') return '';
  return 'Rp ' + new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(value));
}

export function formatNumber(value: number | null | undefined): string {
  return new Intl.NumberFormat('id-ID').format(value ?? 0);
}

/** 08xxx -> 628xxx, buang karakter non-angka */
export function normalizeWhatsapp(raw: string | null | undefined): string {
  const digits = (raw ?? '').replace(/\D/g, '');
  if (digits.startsWith('0')) return '62' + digits.slice(1);
  return digits;
}

export function whatsappLink(raw: string | null | undefined, message: string): string | null {
  const number = normalizeWhatsapp(raw);
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/** Bersihkan kata kunci agar aman dipakai di filter PostgREST (.or / ilike) */
export function cleanKeyword(raw: string | string[] | undefined | null): string {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return (value ?? '').replace(/[,()%*\\"':]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 100);
}

export function one<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

export const STORE_TIMEZONE = 'Asia/Makassar'; // WITA

export type StoreHours = { is_open: boolean; open_time: string | null; close_time: string | null };

/** "08:00:00" -> "08:00" */
export function hhmm(t: string | null | undefined): string | null {
  return t ? t.slice(0, 5) : null;
}

const toMinutes = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};

/**
 * Status toko saat ini (waktu WITA).
 * Buka = saklar manual ON dan (jam belum diatur, atau sekarang berada dalam jam buka).
 * Mendukung jam lewat tengah malam (mis. 18:00 - 02:00). Jam buka = jam tutup dianggap 24 jam.
 */
export function getStoreStatus(store: StoreHours, now: Date = new Date()) {
  const open = hhmm(store.open_time);
  const close = hhmm(store.close_time);
  const hours = open && close ? `${open} - ${close} WITA` : null;

  if (!store.is_open) {
    return { isOpen: false, label: 'Tutup', note: 'Sedang tutup sementara', hours };
  }
  if (!open || !close) {
    return { isOpen: true, label: 'Buka', note: null as string | null, hours };
  }

  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: STORE_TIMEZONE, hour: '2-digit', minute: '2-digit', hour12: false }).format(now);
  const [h, m] = parts.split(':').map(Number);
  const cur = (h % 24) * 60 + m;
  const o = toMinutes(open);
  const c = toMinutes(close);

  const within = o === c ? true : o < c ? cur >= o && cur < c : cur >= o || cur < c;
  return within
    ? { isOpen: true, label: 'Buka', note: `Tutup pukul ${close}`, hours }
    : { isOpen: false, label: 'Tutup', note: `Buka pukul ${open}`, hours };
}