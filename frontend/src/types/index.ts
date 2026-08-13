export type UserStatus = 'created' | 'verified' | 'restricted';
export type UserRole = 'customer' | 'admin';
export type OrderStatus =
  | 'created'
  | 'preparing'
  | 'ready_for_dispatch'
  | 'dispatched'
  | 'delivered'
  | 'undelivered'
  | 'returned'
  | 'refunded'
  | 'cancelled';
export type ProductCountry = 'Global' | 'India' | 'Sweden';

export interface ProductVariant {
  id: string;
  sku: string;
  color: string | null;
  size: string | null;
  price: number;
  stock: number;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  updated_by: string | null;
}

export interface Product {
  id: string;
  name: string;
  description: string | null;
  images: string[];
  price: number | null;
  category: string | null;
  related_product_ids: string[];
  tags: string[];
  country: ProductCountry;
  variants: ProductVariant[];
  created_at: string;
  updated_at: string;
  created_by: string | null;
  updated_by: string | null;
}

export interface UserProfile {
  id: string;
  first_name: string | null;
  last_name: string | null;
  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  zip: string | null;
  phone: string | null;
  phone_isd: string | null;
  whatsapp_linked: boolean;
  date_of_birth: string | null;
  email: string;
  status: UserStatus;
  role: UserRole;
  instagram_id: string | null;
  facebook_id: string | null;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  updated_by: string | null;
}

export interface OrderItem {
  id: string;
  product_id: string;
  variant_id: string | null;
  quantity: number;
  unit_price: number;
  created_at: string;
}

export interface Order {
  id: string;
  user_id: string;
  status: OrderStatus;
  items: OrderItem[];
  created_at: string;
  updated_at: string;
  created_by: string | null;
  updated_by: string | null;
}

export interface ProductFacets {
  categories: string[];
  tags: string[];
  countries: ProductCountry[];
}

export interface ProductFilters {
  category?: string;
  country?: ProductCountry;
  tag?: string;
  search?: string;
}
