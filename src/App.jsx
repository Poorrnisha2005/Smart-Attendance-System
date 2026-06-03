import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { RegisterFace } from './pages/RegisterFace';
import { Attendance } from './pages/Attendance';
import { Dashboard } from './pages/Dashboard';
import { Analytics } from './pages/Analytics';
import { UserManagement } from './pages/UserManagement';
import { CalendarView } from './pages/CalendarView';
import { AdminSettings } from './pages/AdminSettings';

function App() {
  return (
    <Router>
      <Layout>
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/register" element={<RegisterFace />} />
            <Route path="/attendance" element={<Attendance />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/calendar" element={<CalendarView />} />
            <Route path="/admin" element={<AdminSettings />} />
            <Route path="/users" element={<UserManagement />} />
          </Routes>
        </AnimatePresence>
      </Layout>
    </Router>
  );
}

export default App;
