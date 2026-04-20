import React from 'react';

export const Card = ({ glassmorphism = false, children, className = '', ...props }) => {
  const styles = glassmorphism 
    ? 'glass-morphism border-white shadow-xl shadow-slate-200/50' 
    : 'card bg-white border border-slate-200/50 backdrop-blur-md shadow-lg shadow-slate-100';
  
  return (
    <div className={`p-6 rounded-[24px] ${styles} ${className}`} {...props}>
      {children}
    </div>
  );
};