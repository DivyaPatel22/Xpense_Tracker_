import { api } from './api';

export const expenseService = {
  getExpenses: (params = {}) =>
    api.get('/api/v1/expenses', { params }),

  getExpense: (id) =>
    api.get(`/api/v1/expenses/${id}`),

  createExpense: (data) =>
    api.post('/api/v1/expenses', data),

  updateExpense: (id, data) =>
    api.put(`/api/v1/expenses/${id}`, data),

  deleteExpense: (id) =>
    api.delete(`/api/v1/expenses/${id}`),

  getSummary: (params = {}) =>
    api.get('/api/v1/expenses/summary', { params }),
};