import type { Product, User } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export interface Credentials {
  login: string;
  password: string;
}

async function request<T>(path: string, options: RequestInit = {}, creds?: Credentials | null): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };

  // Для запросов админа отправляем логин и пароль в заголовках
  if (creds) {
    headers['x-login'] = encodeURIComponent(creds.login);
    headers['x-password'] = encodeURIComponent(creds.password);
  }

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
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

  // GET — доступен всем
  getProducts: () => request<Product[]>('/products'),

  // POST и DELETE — сервер проверит логин и пароль админа
  createProduct: (name: string, price: number, creds: Credentials | null) =>
    request<Product>('/products', { method: 'POST', body: JSON.stringify({ name, price }) }, creds),

  deleteProduct: (id: number, creds: Credentials | null) =>
    request<{ message: string; id: number }>(`/products/${id}`, { method: 'DELETE' }, creds),
};
