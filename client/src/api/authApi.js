import { apiRequest } from './client';

export const register = (data) => apiRequest('/auth/register', { method: 'POST', body: data });
export const loginUser = (identifier, password) =>
  apiRequest('/auth/login', { method: 'POST', body: { identifier, password } });
export const getMe = () => apiRequest('/auth/me');
