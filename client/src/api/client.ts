import type { AuthResponse, Product } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request<T>(path: string, options: RequestInit = {}, token?: string | null): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || `Ошибка ${res.status}`);
  }
  return data as T;
}

export const api = {
  login: (login: string, password: string) =>
    request<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify({ login, password }) }),

  register: (login: string, password: string) =>
    request<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify({ login, password }) }),

  // GET — без токена
  getProducts: () => request<Product[]>('/products'),

  // POST и DELETE — с токеном админа
  createProduct: (name: string, price: number, token: string | null) =>
    request<Product>('/products', { method: 'POST', body: JSON.stringify({ name, price }) }, token),

  deleteProduct: (id: number, token: string | null) =>
    request<{ message: string; id: number }>(`/products/${id}`, { method: 'DELETE' }, token),
};
