import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../hooks/useAuth';
import { TrendingUp, ArrowLeft, User, Mail, Lock, CheckCircle2, AlertCircle } from 'lucide-react';

export const Signup = () => {
  const navigate = useNavigate();
  const { signup, startGoogleAuth } = useAuth();
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState(null);

  const onSubmit = async (data) => {
    setIsLoading(true);
    setServerError(null);
    try {
      await signup(data.name, data.email, data.password);
      navigate('/dashboard');
    } catch (error) {
      console.error('Signup failed:', error);
      setServerError(error.response?.data?.detail || 'Account creation failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    try {
      await startGoogleAuth();
    } catch (error) {
      console.error('Google signup initialization failed:', error);
      setServerError('Failed to initialize Google signup.');
    }
  };

  const password = watch('password');

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden">
      <Link to="/" className="absolute top-8 left-8 flex items-center gap-2 text-zinc-500 hover:text-white transition-all group z-10">
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        <span className="text-[10px] font-bold tracking-[2px] uppercase">Back</span>
      </Link>

      <div className="w-full max-w-[450px] z-10 animate-fade-in">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-white rounded-lg mb-6">
            <TrendingUp className="text-black w-6 h-6" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Create Account</h1>
          <p className="text-zinc-500 text-sm font-medium">Join the professional financial network.</p>
        </div>

        <div className="pro-card p-10 bg-[#050505]">
          {serverError && (
            <div className="mb-6 p-4 rounded-lg bg-red-500/5 border border-red-500/10 text-red-500 text-[10px] uppercase tracking-widest flex items-center gap-3">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span className="font-bold">{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Full Name</label>
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-white transition-colors" />
                <input 
                  type="text" 
                  {...register('name', { required: 'Required' })} 
                  placeholder="John Doe"
                  className="w-full h-12 bg-transparent border border-white/10 rounded-lg pl-12 pr-4 text-white placeholder:text-zinc-700 focus:outline-none focus:border-white transition-all"
                />
              </div>
              {errors.name && <p className="text-[10px] text-red-500 mt-1 ml-1 font-bold">{errors.name.message}</p>}
            </div>

            <div className="space-y-1">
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

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Secret</label>
                <input 
                  type="password" 
                  {...register('password', { required: 'Required', minLength: 8 })} 
                  placeholder="8+ chars"
                  className="w-full h-12 bg-transparent border border-white/10 rounded-lg px-4 text-white placeholder:text-zinc-700 focus:outline-none focus:border-white transition-all"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Confirm</label>
                <input 
                  type="password" 
                  {...register('confirmPassword', { required: 'Required' })} 
                  placeholder="••••••••"
                  className="w-full h-12 bg-transparent border border-white/10 rounded-lg px-4 text-white placeholder:text-zinc-700 focus:outline-none focus:border-white transition-all"
                />
              </div>
            </div>

            <button type="submit" className="w-full h-12 bg-white text-black rounded-lg font-bold text-[10px] uppercase tracking-[2px] transition-all hover:bg-zinc-200 disabled:opacity-50 mt-4" disabled={isLoading}>
              {isLoading ? 'Processing...' : 'Create Account'}
            </button>
          </form>

          <div className="relative my-8 text-center">
            <span className="text-[9px] uppercase tracking-[3px] text-zinc-700 font-bold">Encrypted Node Access</span>
          </div>

          <button 
            type="button"
            onClick={handleGoogleSignup}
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
          Have identity? <Link to="/login" className="text-white hover:underline ml-1 transition-colors">Sign in</Link>
        </p>
      </div>
    </div>
  );
};
