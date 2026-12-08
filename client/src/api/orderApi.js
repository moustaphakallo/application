import { apiRequest } from './client';

export const createOrder = (items) => apiRequest('/orders', { method: 'POST', body: { items } });
export const getMyOrders = () => apiRequest('/orders');
export const getOrder = (id) => apiRequest(`/orders/${encodeURIComponent(id)}`);
export const payOrder = (id, pin) =>
  apiRequest(`/orders/${encodeURIComponent(id)}/pay`, { method: 'POST', body: { pin } });
export const cancelOrder = (id) =>
  apiRequest(`/orders/${encodeURIComponent(id)}/cancel`, { method: 'POST' });
