import { apiRequest } from './client';

export const lookupUser = (query) => apiRequest(`/users/lookup?q=${encodeURIComponent(query)}`);
