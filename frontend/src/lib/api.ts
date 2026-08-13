import type {
  Order,
  OrderStatus,
  Product,
  ProductFacets,
  ProductFilters,
  UserProfile,
} from '../types';
import { supabase } from './supabase';

const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';

async function getAuthHeaders(): Promise<HeadersInit> {
  if (!supabase) {
    return { 'Content-Type': 'application/json' };
  }

  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  const headers: HeadersInit = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = await getAuthHeaders();
  const response = await fetch(`${backendUrl}${path}`, {
    ...options,
    headers: { ...headers, ...options.headers },
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: response.statusText }));
    throw new Error(error.detail || 'Request failed');
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return response.json();
}

export const api = {
  products: {
    list: (filters: ProductFilters = {}) => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.set(key, value);
      });
      const query = params.toString();
      return apiFetch<Product[]>(`/api/products${query ? `?${query}` : ''}`);
    },
    facets: () => apiFetch<ProductFacets>('/api/products/facets'),
    get: (id: string) => apiFetch<Product>(`/api/products/${id}`),
    create: (body: unknown) =>
      apiFetch<Product>('/api/products', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: string, body: unknown) =>
      apiFetch<Product>(`/api/products/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    delete: (id: string) =>
      apiFetch<void>(`/api/products/${id}`, { method: 'DELETE' }),
  },
  users: {
    me: () => apiFetch<UserProfile>('/api/users/me'),
    updateMe: (body: Partial<UserProfile>) =>
      apiFetch<UserProfile>('/api/users/me', { method: 'PATCH', body: JSON.stringify(body) }),
    verifyMe: () =>
      apiFetch<UserProfile>('/api/users/me/verify', { method: 'POST' }),
    list: () => apiFetch<UserProfile[]>('/api/users'),
    update: (id: string, body: unknown) =>
      apiFetch<UserProfile>(`/api/users/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  },
  orders: {
    mine: () => apiFetch<Order[]>('/api/orders/me'),
    list: () => apiFetch<Order[]>('/api/orders'),
    update: (id: string, status: OrderStatus) =>
      apiFetch<Order>(`/api/orders/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
  },
};
