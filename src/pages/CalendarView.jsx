import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardHeader } from '../components/ui/Card';
import { getAllAttendance, getAllUsers, getHolidays } from '../services/db';
import { Calendar as CalendarIcon, Users, UserX, Download, CheckCircle2, XCircle, ChevronLeft, ChevronRight, Palmtree } from 'lucide-react';

export function CalendarView() {
  const [records, setRecords] = useState([]);
  const [users, setUsers] = useState([]);
  const [holidays, setHolidays] = useState([]);
  
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDateStr, setSelectedDateStr] = useState(today.toISOString().split('T')[0]);

  useEffect(() => {
    async function fetchData() {
      try {
        const fetchedUsers = await getAllUsers();
        setUsers(fetchedUsers);
        const fetchedRecords = await getAllAttendance();
        setRecords(fetchedRecords);
        const fetchedHolidays = await getHolidays();
        setHolidays(fetchedHolidays);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    }
    fetchData();
  }, []);

  // Compute Present and Absent users for the selected date
  const { presentUsers, absentUsers } = useMemo(() => {
    const dayRecords = records.filter(r => r.date === selectedDateStr);
    const presentUserIds = new Set(dayRecords.map(r => r.userId));
    
    const present = [];
    const absent = [];
    
    users.forEach(user => {
      if (presentUserIds.has(user.id)) {
        present.push(user);
      } else {
        absent.push(user);
      }
    });

    return { presentUsers: present, absentUsers: absent };
  }, [users, records, selectedDateStr]);

  // Calendar Grid Logic
  const monthData = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayIndex = new Date(year, month, 1).getDay(); // 0 (Sun) to 6 (Sat)
    
    const days = [];
    // Fill empty slots before first day
    for (let i = 0; i < firstDayIndex; i++) {
      days.push(null);
    }
    // Fill actual days
    for (let i = 1; i <= daysInMonth; i++) {
      // pad month and day with leading zero if needed
      const mStr = String(month + 1).padStart(2, '0');
      const dStr = String(i).padStart(2, '0');
      const dateStr = `${year}-${mStr}-${dStr}`;
      days.push({
        day: i,
        dateStr: dateStr,
        isToday: dateStr === today.toISOString().split('T')[0],
        holiday: holidays.find(h => h.date === dateStr)
      });
    }
    return days;
  }, [currentMonth, holidays]);

  const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));

  const handleDateClick = (dayObj) => {
    if (dayObj) setSelectedDateStr(dayObj.dateStr);
  };

  const selectedHoliday = holidays.find(h => h.date === selectedDateStr);

  const handleExportCSV = () => {
    if (absentUsers.length === 0) return alert("No absentees to export.");
    const headers = ['Employee Name', 'User ID', 'Status', 'Date'];
    const rows = absentUsers.map(user => `"${user.name}","${user.id}","Absent","${selectedDateStr}"`);
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `absentees_${selectedDateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="flex flex-col gap-8 max-w-6xl mx-auto w-full pt-4 pb-12">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
          <CalendarIcon className="w-8 h-8 text-primary-500" />
          Attendance Calendar
        </h1>
        <p className="text-gray-500 mt-1">Interactive overview of working days and holidays.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
        {/* Full Interactive Calendar */}
        <Card className="xl:col-span-2 shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">
              {currentMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
            </h2>
            <div className="flex gap-2">
              <button onClick={prevMonth} className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </button>
              <button onClick={nextMonth} className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                <ChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {dayNames.map(d => (
              <div key={d} className="text-center font-semibold text-gray-500 text-sm py-2">{d}</div>
            ))}
            
            {monthData.map((dayObj, i) => {
              if (!dayObj) return <div key={`empty-${i}`} className="p-4" />;
              
              const isSelected = selectedDateStr === dayObj.dateStr;
              const isHoliday = !!dayObj.holiday;
              
              let baseClasses = "relative p-2 md:p-4 min-h-[80px] rounded-xl border flex flex-col items-start transition-all cursor-pointer ";
              
              if (isSelected) {
                baseClasses += "ring-2 ring-primary-500 shadow-md ";
                if (isHoliday) baseClasses += "bg-rose-50 border-rose-200 dark:bg-rose-900/30 dark:border-rose-700";
                else baseClasses += "bg-primary-50 border-primary-200 dark:bg-primary-900/20 dark:border-primary-700";
              } else {
                if (isHoliday) baseClasses += "bg-rose-50/30 border-rose-100 dark:bg-rose-900/10 dark:border-rose-900/30 hover:bg-rose-50 dark:hover:bg-rose-900/20";
                else baseClasses += "bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700/50 hover:border-primary-300 dark:hover:border-primary-700 hover:shadow-sm";
              }

              return (
                <div 
                  key={i} 
                  onClick={() => handleDateClick(dayObj)}
                  className={baseClasses}
                >
                  <span className={`font-semibold text-sm ${dayObj.isToday ? 'bg-primary-500 text-white w-7 h-7 rounded-full flex items-center justify-center' : 'text-gray-700 dark:text-gray-300'}`}>
                    {dayObj.day}
                  </span>
                  {isHoliday && (
                    <div className="mt-auto w-full">
                      <span className="block truncate text-[10px] font-medium text-rose-600 dark:text-rose-400 bg-rose-100 dark:bg-rose-900/40 px-1.5 py-0.5 rounded">
                        {dayObj.holiday.reason}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        {/* Selected Date Details Panel */}
        <div className="flex flex-col gap-6">
          <Card className="bg-gradient-to-br from-gray-900 to-gray-800 text-white shadow-lg border-0">
             <div className="p-2">
               <h3 className="text-gray-400 text-sm font-medium uppercase tracking-wider mb-1">Selected Date</h3>
               <p className="text-2xl font-bold">{new Date(selectedDateStr).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
               
               {selectedHoliday && (
                 <div className="mt-4 p-3 bg-rose-500/20 rounded-lg border border-rose-500/30 flex items-center gap-3">
                   <Palmtree className="w-6 h-6 text-rose-400" />
                   <div>
                     <p className="text-rose-300 text-xs font-semibold uppercase">Official Holiday</p>
                     <p className="text-white font-medium">{selectedHoliday.reason}</p>
                   </div>
                 </div>
               )}
             </div>
          </Card>

          {!selectedHoliday ? (
            <div className="grid grid-cols-2 gap-4">
              <Card className="bg-gradient-to-br from-green-50 to-white dark:from-green-900/20 dark:to-gray-800 border-green-100 dark:border-green-900/50">
                 <div className="text-center py-2">
                   <CheckCircle2 className="w-8 h-8 mx-auto text-green-500 mb-2" />
                   <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Present</h3>
                   <p className="text-3xl font-bold text-gray-900 dark:text-white">{presentUsers.length}</p>
                 </div>
              </Card>
              <Card className="bg-gradient-to-br from-rose-50 to-white dark:from-rose-900/20 dark:to-gray-800 border-rose-100 dark:border-rose-900/50">
                 <div className="text-center py-2">
                   <XCircle className="w-8 h-8 mx-auto text-rose-500 mb-2" />
                   <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Absent</h3>
                   <p className="text-3xl font-bold text-gray-900 dark:text-white">{absentUsers.length}</p>
                 </div>
              </Card>
            </div>
          ) : (
            <div className="text-center p-8 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-gray-200 dark:border-gray-700">
              <Palmtree className="w-12 h-12 mx-auto text-gray-400 mb-3" />
              <p className="text-gray-500 font-medium">Enjoy the holiday! No attendance tracking for this date.</p>
            </div>
          )}
        </div>
      </div>

      {/* Absentees Data Sheet (Only show if not a holiday) */}
      {!selectedHoliday && (
        <Card className="mt-4 shadow-md border border-gray-200 dark:border-gray-700">
          <div className="flex justify-between items-center mb-4">
            <CardHeader 
              title="Absentees Report Sheet" 
              description={`Total Absentees: ${absentUsers.length}`}
            />
            <button 
              onClick={handleExportCSV}
              className="flex items-center gap-2 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-sm transition-colors font-medium text-sm"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Export Absentees CSV</span>
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-700 dark:text-gray-300">
              <thead className="bg-gray-50 dark:bg-gray-800/80 text-gray-900 dark:text-gray-100 border-y border-gray-200 dark:border-gray-700">
                <tr>
                  <th className="px-6 py-4 font-semibold">Employee Name</th>
                  <th className="px-6 py-4 font-semibold">User ID</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Date</th>
                </tr>
              </thead>
              <tbody>
                {absentUsers.length > 0 ? (
                  absentUsers.map((user, index) => (
                    <tr key={index} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors">
                      <td className="px-6 py-4 font-medium text-gray-900 dark:text-gray-100">
                        {user.name}
                      </td>
                      <td className="px-6 py-4 text-gray-500 font-mono text-xs">
                        {user.id}
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-50 text-rose-700 dark:bg-rose-900/20 dark:text-rose-400 font-medium text-xs border border-rose-200 dark:border-rose-800">
                          <XCircle className="w-3 h-3" />
                          Absent
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-500">
                        {new Date(selectedDateStr).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="px-6 py-8 text-center text-gray-500">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <UserX className="w-8 h-8 text-gray-300 dark:text-gray-600" />
                        <p>No absentees for this date.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
