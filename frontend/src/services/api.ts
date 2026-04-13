import axios from 'axios';
import { LoginForm, User } from '../types';

const api = axios.create({
  baseURL: '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authApi = {
  login: async (data: LoginForm): Promise<{ token: string; user: User }> => {
    console.log('API login called with:', data);
    const response = await api.post('/v1/auth/login', data);
    const { token, user } = response.data;
    console.log('Login response:', response.data);
    localStorage.setItem('token', token);
    return { token, user };
  },
  logout: () => {
    localStorage.removeItem('token');
  },
};

export default api;

