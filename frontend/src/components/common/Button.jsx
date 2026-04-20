import React from 'react';

export const Button = ({ 
  variant = 'primary', 
  size = 'md', 
  loading = false, 
  children,
  className = '',
  ...props 
}) => {
  const baseStyles = 'font-medium rounded-lg transition-all duration-150 cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-50';
  
  const variants = {
    primary: 'bg-brand-primary text-white hover:bg-brand-primary/90 shadow-lg shadow-brand-primary/20 hover:shadow-brand-primary/30',
    secondary: 'bg-white text-brand-primary border border-brand-primary/20 hover:bg-brand-primary/5',
    danger: 'bg-brand-danger text-white hover:bg-brand-danger/90 shadow-lg shadow-brand-danger/20',
  };

  const sizes = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-4 py-2.5 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  return (
    <button className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`} disabled={loading} {...props}>
      {children}
    </button>
  );
};