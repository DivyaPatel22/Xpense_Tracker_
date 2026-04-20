import { api } from './api';

export const reportService = {
  getMonthlyReport: (year, month) =>
    api.get('/api/v1/reports/monthly', { params: { year, month } }),

  getYearlyReport: (year) =>
    api.get('/api/v1/reports/yearly', { params: { year } }),

  getCategoryReport: () =>
    api.get('/api/v1/reports/category'),

  getTrend: (months = 6) =>
    api.get('/api/v1/reports/trend', { params: { months } }),

  exportCSV: () =>
    api.get('/api/v1/reports/export/csv', { responseType: 'blob' }),

  exportPDF: () =>
    api.get('/api/v1/reports/export/pdf', { responseType: 'blob' }),
};
