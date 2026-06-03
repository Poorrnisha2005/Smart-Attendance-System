import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardHeader } from '../components/ui/Card';
import { getAllAttendance, getAllUsers } from '../services/db';
import { BarChart3, Clock, Calendar, Users, ArrowRight, Download } from 'lucide-react';

export function Analytics() {
  const [records, setRecords] = useState([]);
  const [users, setUsers] = useState([]);
  
  const todayStr = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(todayStr);

  useEffect(() => {
    async function fetchData() {
      const fetchedUsers = await getAllUsers();
      setUsers(fetchedUsers);
      const fetchedRecords = await getAllAttendance();
      setRecords(fetchedRecords);
    }
    fetchData();
  }, []);

  // Compute daily analytics for selected date
  const dailyAnalytics = useMemo(() => {
    const data = {};
    users.forEach(u => {
      data[u.id] = { user: u, checkIn: null, checkOut: null, durationMs: 0, punches: 0 };
    });

    const dayRecords = records.filter(r => r.date === selectedDate);
    
    // Process punches
    dayRecords.forEach(record => {
      const uid = record.userId;
      if (data[uid]) {
        if (!data[uid].checkIn || record.timestamp < data[uid].checkIn) {
          data[uid].checkIn = record.timestamp;
        }
        if (!data[uid].checkOut || record.timestamp > data[uid].checkOut) {
          data[uid].checkOut = record.timestamp;
        }
        data[uid].punches += 1;
      }
    });

    // Calculate duration
    Object.values(data).forEach(entry => {
      if (entry.checkIn && entry.checkOut && entry.checkIn !== entry.checkOut) {
        entry.durationMs = entry.checkOut - entry.checkIn;
      }
    });

    return Object.values(data).filter(d => d.punches > 0);
  }, [users, records, selectedDate]);

  // Compute monthly analytics (for the month of the selectedDate)
  const monthlyAnalytics = useMemo(() => {
    const [year, month] = selectedDate.split('-');
    const prefix = `${year}-${month}`;
    
    const monthRecords = records.filter(r => r.date.startsWith(prefix));
    const data = {};
    
    users.forEach(u => {
      data[u.id] = { user: u, daysPresent: new Set() };
    });

    monthRecords.forEach(record => {
      if (data[record.userId]) {
        data[record.userId].daysPresent.add(record.date);
      }
    });

    return data;
  }, [users, records, selectedDate]);

  // Format helpers
  const formatTime = (ts) => {
    if (!ts) return '-';
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDuration = (ms) => {
    if (!ms) return 'Just Arrived';
    const totalMinutes = Math.floor(ms / 60000);
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    return `${hours}h ${mins}m`;
  };

  const totalPresentToday = dailyAnalytics.length;
  const avgMonthlyDays = users.length > 0 
    ? (Object.values(monthlyAnalytics).reduce((acc, curr) => acc + curr.daysPresent.size, 0) / users.length).toFixed(1)
    : 0;

  const handleExportCSV = () => {
    if (dailyAnalytics.length === 0) {
      alert("No data to export for this date.");
      return;
    }

    const headers = ['Employee Name', 'User ID', 'Check-In', 'Check-Out', 'Working Duration', 'Days Present (Month)'];
    const rows = dailyAnalytics.map(entry => {
      const name = entry.user.name;
      const id = entry.user.id;
      const checkIn = formatTime(entry.checkIn);
      const checkOut = entry.checkIn !== entry.checkOut ? formatTime(entry.checkOut) : 'Still active';
      const duration = formatDuration(entry.durationMs);
      const monthlyData = monthlyAnalytics[entry.user.id];
      const daysInMonth = monthlyData ? monthlyData.daysPresent.size : 0;
      
      return `"${name}","${id}","${checkIn}","${checkOut}","${duration}","${daysInMonth}"`;
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `analytics_${selectedDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto w-full pt-4 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <BarChart3 className="w-8 h-8 text-primary-500" />
            Analytics Dashboard
          </h1>
          <p className="text-gray-500 mt-1">Detailed view of employee attendance and working hours.</p>
        </div>
        
        <div className="flex gap-3">
          <input 
            type="date" 
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm focus:ring-2 focus:ring-primary-500 outline-none text-gray-900 dark:text-gray-100"
          />
          <button 
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-4 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl shadow-sm transition-colors font-medium"
          >
            <Download className="w-5 h-5" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
         <Card className="bg-gradient-to-br from-indigo-50 to-white dark:from-indigo-900/20 dark:to-gray-800 border-indigo-100 dark:border-indigo-900/50">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-indigo-100 dark:bg-indigo-900/50 rounded-lg text-indigo-600 dark:text-indigo-400">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Present Today</h3>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{totalPresentToday} <span className="text-lg text-gray-400 font-normal">/ {users.length}</span></p>
              </div>
            </div>
         </Card>
         <Card className="bg-gradient-to-br from-emerald-50 to-white dark:from-emerald-900/20 dark:to-gray-800 border-emerald-100 dark:border-emerald-900/50">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-emerald-100 dark:bg-emerald-900/50 rounded-lg text-emerald-600 dark:text-emerald-400">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Avg Logging Time</h3>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                  {dailyAnalytics.length > 0 
                    ? formatDuration(dailyAnalytics.reduce((acc, curr) => acc + curr.durationMs, 0) / dailyAnalytics.length)
                    : '-'}
                </p>
              </div>
            </div>
         </Card>
         <Card className="bg-gradient-to-br from-blue-50 to-white dark:from-blue-900/20 dark:to-gray-800 border-blue-100 dark:border-blue-900/50">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 dark:bg-blue-900/50 rounded-lg text-blue-600 dark:text-blue-400">
                <Calendar className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Avg Monthly Days</h3>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{avgMonthlyDays}</p>
              </div>
            </div>
         </Card>
      </div>

      {/* Main Table */}
      <Card className="mt-4 shadow-md border border-gray-200 dark:border-gray-700">
        <CardHeader 
          title={`Daily Log - ${new Date(selectedDate).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric'})}`}
          description="Entry and exit times for all present employees."
        />
        <div className="overflow-x-auto mt-4">
          <table className="w-full text-sm text-left text-gray-700 dark:text-gray-300">
            <thead className="bg-gray-50 dark:bg-gray-800/80 text-gray-900 dark:text-gray-100 border-y border-gray-200 dark:border-gray-700">
              <tr>
                <th className="px-6 py-4 font-semibold">Employee</th>
                <th className="px-6 py-4 font-semibold">Check-In</th>
                <th className="px-6 py-4 font-semibold">Check-Out</th>
                <th className="px-6 py-4 font-semibold">Working Duration</th>
                <th className="px-6 py-4 font-semibold border-l border-gray-200 dark:border-gray-700">Days Present (Month)</th>
              </tr>
            </thead>
            <tbody>
              {dailyAnalytics.length > 0 ? (
                dailyAnalytics.map((entry, index) => {
                  const monthlyData = monthlyAnalytics[entry.user.id];
                  const daysInMonth = monthlyData ? monthlyData.daysPresent.size : 0;
                  
                  return (
                    <tr key={index} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors">
                      <td className="px-6 py-5 font-medium text-gray-900 dark:text-gray-100 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/50 text-primary-700 dark:text-primary-300 flex items-center justify-center font-bold text-xs">
                          {entry.user.name.charAt(0).toUpperCase()}
                        </div>
                        {entry.user.name}
                      </td>
                      <td className="px-6 py-5">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400 font-medium text-xs">
                          <ArrowRight className="w-3 h-3" />
                          {formatTime(entry.checkIn)}
                        </span>
                      </td>
                      <td className="px-6 py-5">
                        {entry.checkIn !== entry.checkOut ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-50 text-rose-700 dark:bg-rose-900/20 dark:text-rose-400 font-medium text-xs">
                            <ArrowRight className="w-3 h-3 rotate-180" />
                            {formatTime(entry.checkOut)}
                          </span>
                        ) : (
                          <span className="text-gray-400 italic text-xs">Still active</span>
                        )}
                      </td>
                      <td className="px-6 py-5 font-semibold text-gray-800 dark:text-gray-200">
                        {formatDuration(entry.durationMs)}
                      </td>
                      <td className="px-6 py-5 border-l border-gray-100 dark:border-gray-700">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-gray-900 dark:text-white">{daysInMonth}</span>
                          <span className="text-gray-400 text-xs uppercase">Days</span>
                        </div>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <Users className="w-12 h-12 text-gray-300 dark:text-gray-600" />
                      <p>No attendance data recorded for this date.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
