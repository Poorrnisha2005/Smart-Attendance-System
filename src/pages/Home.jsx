import React from 'react';
import { Link } from 'react-router-dom';
import { Camera, Clock, Users, ShieldCheck } from 'lucide-react';
import { Card } from '../components/ui/Card';

export function Home() {
  return (
    <div className="flex flex-col gap-8 h-full items-center justify-center py-12">
      <div className="text-center max-w-2xl">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-primary-100 dark:bg-primary-900/30 rounded-full mb-6">
          <ShieldCheck className="w-10 h-10 text-primary-600 dark:text-primary-400" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-gray-100 mb-4 tracking-tight transition-colors">
          Smart Face Attendance
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 transition-colors">
          A secure, fast, and offline-first facial recognition attendance system.
          Register users with their webcam and mark daily attendance securely without proxy risks.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl">
        <Link to="/register" className="group">
          <Card className="h-full hover:border-primary-300 dark:hover:border-primary-600 hover:shadow-md transition-all cursor-pointer bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900/50">
            <div className="bg-blue-100 dark:bg-blue-900/40 w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Camera className="text-blue-600 dark:text-blue-400 w-6 h-6" />
            </div>
            <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-gray-100">1. Register Face</h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm">Add users to the system by capturing their facial features through the webcam.</p>
          </Card>
        </Link>

        <Link to="/attendance" className="group">
          <Card className="h-full hover:border-primary-300 dark:hover:border-primary-600 hover:shadow-md transition-all cursor-pointer bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900/50">
            <div className="bg-green-100 dark:bg-green-900/40 w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Clock className="text-green-600 dark:text-green-400 w-6 h-6" />
            </div>
            <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-gray-100">2. Mark Attendance</h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm">Real-time facial scanning to recognize users and record their attendance automatically.</p>
          </Card>
        </Link>
        
        <Link to="/dashboard" className="group">
          <Card className="h-full hover:border-primary-300 dark:hover:border-primary-600 hover:shadow-md transition-all cursor-pointer bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900/50">
            <div className="bg-purple-100 dark:bg-purple-900/40 w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Users className="text-purple-600 dark:text-purple-400 w-6 h-6" />
            </div>
            <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-gray-100">3. View Records</h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm">Monitor daily attendance logs and manage registered users in the dashboard.</p>
          </Card>
        </Link>
      </div>
    </div>
  );
}
