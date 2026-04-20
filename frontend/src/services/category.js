import api from './api';

export const categoryService = {
  getCategories: () => api.get('/api/v1/categories'),
  createCategory: (data) => api.post('/api/v1/categories', data),
  updateCategory: (id, data) => api.put(`/api/v1/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/api/v1/categories/${id}`),
};
