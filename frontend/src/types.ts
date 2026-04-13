export interface User {
  id: number;
  username: string;
}

export interface LoginForm {
  username: string;
  password: string;
}

export interface Item {
  id: number;
  name: string;
  code?: string;
  unit?: string;
  price: number;
  stock: number;
}

export interface Supplier {
  id: number;
  name: string;
  contact?: string;
  address?: string;
}

export interface Customer {
  id: number;
  name: string;
  contact?: string;
  address?: string;
}

export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
}

