import { apiRequest } from './client';

export const getStats = () => apiRequest('/admin/stats');
export const getAllUsers = () => apiRequest('/admin/users');
export const getAllOrders = (status = '') =>
  apiRequest(`/admin/orders${status ? `?status=${encodeURIComponent(status)}` : ''}`);
export const getAllTransactions = () => apiRequest('/admin/transactions');
export const getAllProducts = () => apiRequest('/admin/products');
