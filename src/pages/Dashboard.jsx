import React, { useState, useEffect } from 'react';
import { Card, CardHeader } from '../components/ui/Card';
import { getAllAttendance, getAllUsers } from '../services/db';
import { Download } from 'lucide-react';

export function Dashboard() {
  const [records, setRecords] = useState([]);
  const [usersMap, setUsersMap] = useState({});
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    async function fetchData() {
      const allUsers = await getAllUsers();
      const map = {};
      allUsers.forEach(u => {
        map[u.id] = u.name;
      });
      setUsersMap(map);

      const allRecords = await getAllAttendance();
      
      // Sort in descending order (newest first)
      allRecords.sort((a, b) => b.timestamp - a.timestamp);
      setRecords(allRecords);
    }
    fetchData();
  }, []);

  const filteredRecords = records.filter(record => record.date === filterDate);

  const handleExportCSV = () => {
    if (filteredRecords.length === 0) {
      alert("No records to export for this date.");
      return;
    }

    const headers = ['User Name', 'Date', 'Time', 'User ID'];
    const rows = filteredRecords.map(record => {
      const name = usersMap[record.userId] || 'Unknown User';
      const time = new Date(record.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      return `"${name}","${record.date}","${time}","${record.userId}"`;
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `attendance_${filterDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto w-full pt-4">
      <Card>
        <div className="flex justify-between items-start mb-6 align-middle">
          <CardHeader 
            title="Attendance Dashboard" 
            description="View daily attendance records."
          />
          <div className="flex gap-3">
            <input 
              type="date" 
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
            />
            <button 
              onClick={handleExportCSV}
              className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors font-medium"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
          <table className="w-full text-sm text-left text-gray-700 dark:text-gray-300">
            <thead className="bg-gray-50 dark:bg-gray-800/50 text-gray-900 dark:text-gray-100 border-b border-gray-200 dark:border-gray-700">
              <tr>
                <th className="px-6 py-4 font-semibold">User Name</th>
                <th className="px-6 py-4 font-semibold">Date</th>
                <th className="px-6 py-4 font-semibold">Time</th>
                <th className="px-6 py-4 font-semibold">User ID</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.length > 0 ? (
                filteredRecords.map((record, index) => (
                  <tr key={index} className="border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-gray-100">
                      {usersMap[record.userId] || 'Unknown User'}
                    </td>
                    <td className="px-6 py-4 text-gray-500">{record.date}</td>
                    <td className="px-6 py-4 text-gray-500">
                      {new Date(record.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </td>
                    <td className="px-6 py-4 text-gray-400 text-xs">{record.userId}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-6 py-8 text-center text-gray-500">
                    No attendance records found for {filterDate}.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
      
      {/* Quick Stats overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
         <Card className="bg-gradient-to-br from-blue-50 to-white dark:from-blue-900/20 dark:to-gray-800">
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Total Present Today</h3>
            <p className="text-4xl font-bold text-gray-900 dark:text-white">{filteredRecords.length}</p>
         </Card>
         <Card className="bg-gradient-to-br from-purple-50 to-white dark:from-purple-900/20 dark:to-gray-800">
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Total Registered Users</h3>
            <p className="text-4xl font-bold text-gray-900 dark:text-white">{Object.keys(usersMap).length}</p>
         </Card>
      </div>
    </div>
  );
}
