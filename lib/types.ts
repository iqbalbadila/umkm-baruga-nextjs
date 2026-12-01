export type Category = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
};

export type Store = {
  id: number;
  user_id: string;
  store_name: string;
  description: string | null;
  address: string | null;
  google_maps: string | null;
  village: string;
  district: string;
  whatsapp: string;
  photo: string | null;
  status: 'aktif' | 'nonaktif';
  is_open: boolean;
  open_time: string | null;
  close_time: string | null;
  rating: number;
  rating_count: number;
  view_count: number;
  created_at: string;
};

export type Product = {
  id: number;
  store_id: number;
  category_id: number;
  product_name: string;
  description: string | null;
  price: number | null;
  unit: string | null;
  photo: string | null;
  stock_status: 'tersedia' | 'kosong';
  view_count: number;
  created_at: string;
};

export type ProductWithRelations = Product & {
  store: Pick<Store, 'id' | 'store_name' | 'status' | 'whatsapp' | 'rating'> | null;
  category: Pick<Category, 'id' | 'name' | 'slug'> | null;
};

export type ActionState = { error?: string; success?: string; fieldErrors?: Record<string, string> } | undefined;

export type Role = 'admin' | 'penjual';

export type AdminUserRow = {
  id: string;
  email: string;
  name: string;
  role: Role;
  created_at: string;
  last_sign_in_at: string | null;
  store_id: number | null;
  store_name: string | null;
};
