import { apiRequest } from './client';

export const getProducts = () => apiRequest('/products');
export const getProduct = (id) => apiRequest(`/products/${encodeURIComponent(id)}`);
export const getAllProducts = () => apiRequest('/admin/products');
export const createProduct = (data) => apiRequest('/products', { method: 'POST', body: data });
export const updateProduct = (id, data) =>
  apiRequest(`/products/${encodeURIComponent(id)}`, { method: 'PATCH', body: data });
export const hideProduct = (id) => apiRequest(`/products/${encodeURIComponent(id)}`, { method: 'DELETE' });
