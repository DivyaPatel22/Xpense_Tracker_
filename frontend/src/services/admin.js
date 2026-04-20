import { api } from './api';

export const adminService = {
  // User Management
  getUsers: (params = {}) =>
    api.get('/api/v1/admin/users', { params }),

  getUserDetail: (id) =>
    api.get(`/api/v1/admin/users/${id}`),

  updateUserStatus: (userId, status) =>
    api.put(`/api/v1/admin/users/${userId}/status`, { status }),

  updateUserRole: (userId, role) =>
    api.put(`/api/v1/admin/users/${userId}/role`, { role }),

  deleteUser: (id) =>
    api.delete(`/api/v1/admin/users/${id}`),

  // Analytics
  getAnalyticsOverview: () =>
    api.get('/api/v1/admin/analytics/overview'),

  getRegistrationStats: (months = 12) =>
    api.get('/api/v1/admin/analytics/registrations', { params: { months } }),

  getLoginMethodStats: () =>
    api.get('/api/v1/admin/analytics/login-methods'),

  // Announcements
  getAnnouncements: () =>
    api.get('/api/v1/admin/announcements'),

  createAnnouncement: (data) =>
    api.post('/api/v1/admin/announcements', data),

  // Security
  getSecurityLogs: (params = {}) =>
    api.get('/api/v1/admin/security-logs', { params }),

  getSecurityStats: () =>
    api.get('/api/v1/admin/security-logs/stats'),

  getStats: () =>
    api.get('/api/v1/admin/analytics/overview'),
};