import React, { useEffect, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

export const GoogleCallback = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { handleAuthCallback } = useContext(AuthContext);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const accessToken = params.get('access_token');
    const refreshToken = params.get('refresh_token');

    if (accessToken && refreshToken) {
      handleAuthCallback(accessToken, refreshToken);
      // Let the AuthContext verify the token, then redirect to dashboard
      setTimeout(() => {
        navigate('/dashboard');
      }, 500);
    } else {
      console.error('Google Auth: Tokens missing in URL');
      navigate('/login');
    }
  }, [location, handleAuthCallback, navigate]);

  return (
    <div className="flex flex-col items-center justify-center min-vh-100 bg-gray-50">
      <div className="text-center">
        <div className="spinner-border text-primary mb-4" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <h2 className="text-xl font-semibold text-gray-700">Authenticating with Google...</h2>
        <p className="text-gray-500 mt-2">Please wait while we complete your sign-in.</p>
      </div>
    </div>
  );
};

export default GoogleCallback;
