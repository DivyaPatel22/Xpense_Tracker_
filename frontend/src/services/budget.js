import { api } from './api';

export const budgetService = {
  getBudgets: (params = {}) =>
    api.get('/api/v1/budgets', { params }),

  getBudget: (id) =>
    api.get(`/api/v1/budgets/${id}`),

  createBudget: (data) =>
    api.post('/api/v1/budgets', data),

  updateBudget: (id, data) =>
    api.put(`/api/v1/budgets/${id}`, data),

  deleteBudget: (id) =>
    api.delete(`/api/v1/budgets/${id}`),
};