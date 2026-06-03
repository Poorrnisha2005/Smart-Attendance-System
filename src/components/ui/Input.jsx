import React from 'react';

export function Input({ label, error, className = '', ...props }) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>}
      <input
        className={`px-4 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-colors
          ${error ? 'border-red-300 dark:border-red-500/50 focus:ring-red-500' : 'border-gray-300 dark:border-gray-600'}`}
        {...props}
      />
      {error && <span className="text-sm text-red-500 dark:text-red-400">{error}</span>}
    </div>
  );
}
