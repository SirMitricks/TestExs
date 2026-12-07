import type { Product, User } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include', // отправлять cookie с сессией
  });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || `Ошибка ${res.status}`);
  }
  return data as T;
}

export const api = {
  login: (login: string, password: string) =>
    request<User>('/auth/login', { method: 'POST', body: JSON.stringify({ login, password }) }),

  register: (login: string, password: string) =>
    request<User>('/auth/register', { method: 'POST', body: JSON.stringify({ login, password }) }),

  me: () => request<User | null>('/auth/me'),

  logout: () => request<{ message: string }>('/auth/logout', { method: 'POST' }),

  // GET — доступен всем
  getProducts: () => request<Product[]>('/products'),

  // POST и DELETE — сервер проверит по сессии, что это админ
  createProduct: (name: string, price: number) =>
    request<Product>('/products', { method: 'POST', body: JSON.stringify({ name, price }) }),

  deleteProduct: (id: number) => request<{ message: string; id: number }>(`/products/${id}`, { method: 'DELETE' }),
};
