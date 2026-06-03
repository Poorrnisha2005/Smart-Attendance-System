import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Camera, Users, Clock, Home, Sun, Moon, BarChart3, Calendar as CalendarIcon, Settings } from 'lucide-react';

export function Layout({ children }) {
  const location = useLocation();

  const [theme, setTheme] = useState(
    localStorage.getItem('theme') || 'light'
  );

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const navItems = [
    { path: '/', label: 'Home', icon: Home },
    { path: '/register', label: 'Register Face', icon: Camera },
    { path: '/attendance', label: 'Mark Attendance', icon: Clock },
    { path: '/dashboard', label: 'Log', icon: Users },
    { path: '/analytics', label: 'Analytics', icon: BarChart3 },
    { path: '/calendar', label: 'Calendar', icon: CalendarIcon },
    { path: '/admin', label: 'Admin Settings', icon: Settings },
    { path: '/users', label: 'Manage Users', icon: Users },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors">
      <nav className="w-full md:w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 p-4 shrink-0 flex flex-col transition-colors">
        <div className="mb-8 hidden md:block px-4">
          <h1 className="text-xl font-bold text-primary-600 dark:text-primary-400 flex items-center gap-2">
            <Camera className="w-6 h-6" />
            FaceAuth
          </h1>
        </div>
        <ul className="flex md:flex-col gap-2 overflow-x-auto mb-auto">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors whitespace-nowrap ${
                    isActive
                        ? 'bg-primary-50 dark:bg-primary-900/50 text-primary-700 dark:text-primary-300 font-semibold'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="hidden md:inline">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        
        <div className="hidden md:block mt-8">
           <button 
              onClick={toggleTheme}
              className="flex items-center gap-3 px-4 py-3 w-full rounded-xl transition-colors text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
           >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
           </button>
        </div>
        {/* Mobile theme toggle */}
        <div className="md:hidden absolute top-4 right-4">
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-xl transition-colors text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
           >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
           </button>
        </div>
      </nav>

      <main className="flex-1 p-4 md:p-8 overflow-y-auto w-full max-w-5xl mx-auto">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.3 }}
          className="h-full flex flex-col relative"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
