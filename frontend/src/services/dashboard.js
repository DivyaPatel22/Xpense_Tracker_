import { api } from './api';

export const dashboardService = {
  getSummary: (params = {}) =>
    api.get('/api/v1/dashboard/summary', { params }),

  getCharts: (params = {}) =>
    api.get('/api/v1/dashboard/charts', { params }),

  getRecentTransactions: (limit = 10) =>
    api.get(`/api/v1/dashboard/recent?limit=${limit}`),
};