import { api } from './api';

export const incomeService = {
  getIncomes: (params = {}) =>
    api.get('/api/v1/income', { params }),

  getIncome: (id) =>
    api.get(`/api/v1/income/${id}`),

  createIncome: (data) =>
    api.post('/api/v1/income', data),

  updateIncome: (id, data) =>
    api.put(`/api/v1/income/${id}`, data),

  deleteIncome: (id) =>
    api.delete(`/api/v1/income/${id}`),
};