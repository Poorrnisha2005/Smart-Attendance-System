import React from 'react';

export function Card({ children, className = '', padding = 'p-6' }) {
  return (
    <div className={`bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 transition-colors ${padding} ${className}`}>
      {children}
    </div>
  );
}

export function CardHeader({ title, description }) {
  return (
    <div className="mb-6">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white transition-colors">{title}</h2>
      {description && <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 transition-colors">{description}</p>}
    </div>
  );
}
