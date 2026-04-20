import React, { createContext, useState, useEffect } from 'react';
import { authService } from '../services/auth';
import { api } from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem('access_token');
    if (savedToken) {
      setToken(savedToken);
      verifyToken(savedToken);
    } else {
      setIsLoading(false);
    }
  }, []);

  const verifyToken = async (accessToken) => {
    try {
      const response = await api.get('/api/v1/users/me', {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      setUser(response.data);
      setIsAuthenticated(true);
    } catch (error) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email, password) => {
    const response = await authService.login(email, password);
    const { access_token, refresh_token } = response.data.tokens;
    const userData = response.data.user;

    localStorage.setItem('access_token', access_token);
    localStorage.setItem('refresh_token', refresh_token);
    
    setToken(access_token);
    setUser(userData);
    setIsAuthenticated(true);
    setIsLoading(false); // Ensure app knows login is complete immediately
    
    return response.data;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
  };

  const signup = async (name, email, password) => {
    const response = await authService.signup(name, email, password);
    const { access_token, refresh_token } = response.data.tokens;
    const userData = response.data.user;
    
    // Save to local storage first
    localStorage.setItem('access_token', access_token);
    localStorage.setItem('refresh_token', refresh_token);
    
    // Update state immediately
    setToken(access_token);
    setUser(userData);
    setIsAuthenticated(true);
    setIsLoading(false); // Ensure loading is off immediately
    
    return response.data;
  };

  // Google OAuth – login with ID token from Google Sign-In button
  const googleLogin = async (googleToken) => {
    const response = await authService.googleLogin(googleToken);
    localStorage.setItem('access_token', response.data.tokens.access_token);
    localStorage.setItem('refresh_token', response.data.tokens.refresh_token);
    setToken(response.data.tokens.access_token);
    setUser(response.data.user);
    setIsAuthenticated(true);
    return response.data;
  };

  // Google OAuth – redirect to Google authorization page
  const startGoogleAuth = async () => {
    try {
      const response = await authService.getGoogleAuthUrl();
      window.location.href = response.data.auth_url;
    } catch (error) {
      console.error('Google auth error:', error);
      throw error;
    }
  };

  // Google OAuth – handle callback with tokens in URL (from redirect flow)
  const handleAuthCallback = (accessToken, refreshToken) => {
    localStorage.setItem('access_token', accessToken);
    localStorage.setItem('refresh_token', refreshToken);
    setToken(accessToken);
    setIsAuthenticated(true);
    verifyToken(accessToken);
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      isAuthenticated,
      isLoading,
      isAdmin: user?.role === 'admin',
      login,
      logout,
      signup,
      googleLogin,
      startGoogleAuth,
      handleAuthCallback,
    }}>
      {children}
    </AuthContext.Provider>
  );
};