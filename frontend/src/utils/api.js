import axios from 'axios';

const api = axios.create({ baseURL: '/api', timeout: 10000 });

export const fetchSummary    = (month, year) => api.get(`/analysis/summary?month=${month}&year=${year}`);
export const fetchTree        = ()            => api.get('/analysis/tree');
export const fetchBudgetAdvice= (month, year) => api.get(`/analysis/budget-advice?month=${month}&year=${year}`);
export const fetchTransactions= (month, year) => api.get(`/transactions?month=${month}&year=${year}`);
export const createTransaction= (body)        => api.post('/transactions', body);
export const deleteTransaction= (id)          => api.delete(`/transactions/${id}`);

export default api;
