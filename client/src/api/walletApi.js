import { apiRequest } from './client';

export const getWallet = () => apiRequest('/wallet');
export const fundWallet = (amount) => apiRequest('/wallet/fund', { method: 'POST', body: { amount } });
export const transfer = (data) => apiRequest('/wallet/transfer', { method: 'POST', body: data });
export const getTransactions = (page = 1, limit = 20) =>
  apiRequest(`/wallet/transactions?page=${page}&limit=${limit}`);
export const getTransaction = (reference) =>
  apiRequest(`/wallet/transactions/${encodeURIComponent(reference)}`);
