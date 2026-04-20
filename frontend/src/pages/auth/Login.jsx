import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../hooks/useAuth';
import { TrendingUp, ArrowLeft, Mail, Lock, AlertCircle } from 'lucide-react';

export const Login = () => {
  const navigate = useNavigate();
  const { login, startGoogleAuth } = useAuth();
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState(null);

  const onSubmit = async (data) => {
    setIsLoading(true);
    setServerError(null);
    try {
      const response = await login(data.email, data.password);
      if (response.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (error) {
      console.error('Login failed:', error);
      setServerError(error.response?.data?.detail || 'Invalid email or password.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await startGoogleAuth();
    } catch (error) {
      console.error('Google login initialization failed:', error);
      setServerError('Failed to initialize Google login.');
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center px-4 relative overflow-hidden">
      <Link to="/" className="absolute top-8 left-8 flex items-center gap-2 text-zinc-500 hover:text-white transition-all group z-10">
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        <span className="text-[10px] font-bold tracking-[2px] uppercase">Back</span>
      </Link>

      <div className="w-full max-w-[400px] z-10 animate-fade-in">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-white rounded-lg mb-6">
            <TrendingUp className="text-black w-6 h-6" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Welcome Back</h1>
          <p className="text-zinc-500 text-sm font-medium">Log in to your financial portal.</p>
        </div>

        <div className="pro-card p-10 bg-[#050505]">
          {serverError && (
            <div className="mb-6 p-4 rounded-lg bg-red-500/5 border border-red-500/10 text-red-500 text-[10px] uppercase tracking-widest flex items-center gap-3">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span className="font-bold">{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Identity</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-white transition-colors" />
                <input 
                  type="email" 
                  {...register('email', { 
                    required: 'Required',
                    pattern: { value: /^\S+@\S+$/i, message: 'Invalid address' }
                  })} 
                  placeholder="Email address"
                  className="w-full h-12 bg-transparent border border-white/10 rounded-lg pl-12 pr-4 text-white placeholder:text-zinc-700 focus:outline-none focus:border-white transition-all"
                />
              </div>
              {errors.email && <p className="text-[10px] text-red-500 mt-1 ml-1 font-bold">{errors.email.message}</p>}
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center ml-1">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Secret</label>
                <Link to="/forgot-password" size="sm" className="text-[10px] text-zinc-400 hover:text-white font-bold transition-colors">Forgot?</Link>
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-white transition-colors" />
                <input 
                  type="password" 
                  {...register('password', { required: 'Required' })} 
                  placeholder="Password"
                  className="w-full h-12 bg-transparent border border-white/10 rounded-lg pl-12 pr-4 text-white placeholder:text-zinc-700 focus:outline-none focus:border-white transition-all"
                />
              </div>
              {errors.password && <p className="text-[10px] text-red-500 mt-1 ml-1 font-bold">{errors.password.message}</p>}
            </div>

            <button type="submit" className="w-full h-12 bg-white text-black rounded-lg font-bold text-[10px] uppercase tracking-[2px] transition-all hover:bg-zinc-200 disabled:opacity-50" disabled={isLoading}>
              {isLoading ? 'Processing...' : 'Sign In'}
            </button>
          </form>

          <div className="relative my-8 text-center">
            <span className="text-[9px] uppercase tracking-[3px] text-zinc-700 font-bold">Secure Access Only</span>
          </div>

          <button 
            type="button"
            onClick={handleGoogleLogin}
            className="w-full h-12 border border-white/10 rounded-lg flex items-center justify-center gap-3 hover:bg-white/5 transition-all"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="currentColor"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="currentColor" opacity="0.6"/>
            </svg>
            <span className="text-[10px] font-bold uppercase tracking-[2px]">Google</span>
          </button>
        </div>

        <p className="mt-8 text-center text-[10px] text-zinc-500 font-bold uppercase tracking-[1px]">
          No identity? <Link to="/signup" className="text-white hover:underline ml-1 transition-colors">Create account</Link>
        </p>
      </div>
    </div>
  );
};
