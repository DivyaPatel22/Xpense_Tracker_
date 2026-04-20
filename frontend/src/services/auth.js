import { api } from './api';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const authService = {
  login: (email, password) =>
    api.post('/api/v1/auth/login', { email, password }),

  signup: (name, email, password) =>
    api.post('/api/v1/auth/register', { name, email, password }),

  logout: () =>
    api.post('/api/v1/auth/logout'),

  // Google OAuth – ID Token flow (from Google Sign-In button)
  googleLogin: (token) =>
    api.post('/api/v1/auth/google', { token }),

  // Google OAuth – Redirect flow (get the URL to redirect user)
  getGoogleAuthUrl: () =>
    api.get('/api/v1/auth/google/url'),
};