export type Role = 'user' | 'admin';

export interface User {
  id: number;
  login: string;
  role: Role;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  created_at: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}
