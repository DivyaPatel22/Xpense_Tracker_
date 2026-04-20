import { api } from './api';

export const userService = {
  getProfile: () => 
    api.get('/api/v1/users/me'),
    
  updateProfile: (data) => 
    api.put('/api/v1/users/me', data),
    
  changePassword: (data) => 
    api.put('/api/v1/users/me/password', data),
    
  updateSettings: (data) => 
    api.put('/api/v1/users/me/settings', data),
    
  deleteAccount: () => 
    api.delete('/api/v1/users/me'),
};
