import React, { useState, useEffect } from 'react';
import { Card, CardHeader } from '../components/ui/Card';
import { getHolidays, addHoliday, deleteHoliday, getSettings, saveSettings } from '../services/db';
import { Settings, Calendar as CalendarIcon, Clock, Trash2, Plus, Save } from 'lucide-react';

export function AdminSettings() {
  const [holidays, setHolidays] = useState([]);
  const [newHolidayDate, setNewHolidayDate] = useState('');
  const [newHolidayReason, setNewHolidayReason] = useState('');
  
  const [settings, setSettings] = useState({
    checkInTime: '09:00',
    checkOutTime: '17:00'
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      const hols = await getHolidays();
      setHolidays(hols.sort((a, b) => new Date(a.date) - new Date(b.date)));
      
      const sets = await getSettings();
      if (sets.checkInTime || sets.checkOutTime) {
        setSettings({
          checkInTime: sets.checkInTime || '09:00',
          checkOutTime: sets.checkOutTime || '17:00'
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const handleAddHoliday = async (e) => {
    e.preventDefault();
    if (!newHolidayDate) return;
    try {
      await addHoliday(newHolidayDate, newHolidayReason || 'Holiday');
      setNewHolidayDate('');
      setNewHolidayReason('');
      fetchData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteHoliday = async (date) => {
    try {
      await deleteHoliday(date);
      fetchData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSaveSettings = async () => {
    try {
      await saveSettings(settings);
      alert('Settings saved successfully!');
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading settings...</div>;

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto w-full pt-4 pb-12">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
          <Settings className="w-8 h-8 text-primary-500" />
          Admin Settings
        </h1>
        <p className="text-gray-500 mt-1">Manage system timings and working holidays.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Timings Configuration */}
        <Card className="shadow-sm border border-gray-200 dark:border-gray-700">
          <CardHeader title="System Timings" description="Set the standard working hours for employees." />
          <div className="mt-6 flex flex-col gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center gap-2">
                <Clock className="w-4 h-4" /> Default Check-In Time
              </label>
              <input 
                type="time" 
                value={settings.checkInTime}
                onChange={(e) => setSettings({...settings, checkInTime: e.target.value})}
                className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center gap-2">
                <Clock className="w-4 h-4" /> Default Check-Out Time
              </label>
              <input 
                type="time" 
                value={settings.checkOutTime}
                onChange={(e) => setSettings({...settings, checkOutTime: e.target.value})}
                className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
              />
            </div>
            <button 
              onClick={handleSaveSettings}
              className="mt-4 flex items-center justify-center gap-2 w-full py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors font-medium"
            >
              <Save className="w-4 h-4" /> Save Timings
            </button>
          </div>
        </Card>

        {/* Holiday Management */}
        <Card className="shadow-sm border border-gray-200 dark:border-gray-700 flex flex-col">
          <CardHeader title="Manage Holidays" description="Add or remove official holidays." />
          
          <form onSubmit={handleAddHoliday} className="mt-4 flex flex-col sm:flex-row gap-3">
            <input 
              type="date" 
              required
              value={newHolidayDate}
              onChange={(e) => setNewHolidayDate(e.target.value)}
              className="flex-1 px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
            />
            <input 
              type="text" 
              placeholder="Reason (e.g. Christmas)"
              value={newHolidayReason}
              onChange={(e) => setNewHolidayReason(e.target.value)}
              className="flex-1 px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
            />
            <button 
              type="submit"
              className="flex items-center justify-center gap-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors font-medium whitespace-nowrap"
            >
              <Plus className="w-4 h-4" /> Add
            </button>
          </form>

          <div className="mt-6 flex-1 border border-gray-100 dark:border-gray-700 rounded-lg overflow-hidden">
            <div className="max-h-64 overflow-y-auto">
              <table className="w-full text-sm text-left text-gray-700 dark:text-gray-300">
                <thead className="bg-gray-50 dark:bg-gray-800/80 text-gray-900 dark:text-gray-100 sticky top-0">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Date</th>
                    <th className="px-4 py-3 font-semibold">Reason</th>
                    <th className="px-4 py-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {holidays.length > 0 ? (
                    holidays.map((h, i) => (
                      <tr key={i} className="border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50/50 dark:hover:bg-gray-800/50">
                        <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">{new Date(h.date).toLocaleDateString()}</td>
                        <td className="px-4 py-3">{h.reason}</td>
                        <td className="px-4 py-3 text-right">
                          <button 
                            onClick={() => handleDeleteHoliday(h.date)}
                            className="p-1.5 text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-900/30 rounded-md transition-colors"
                            title="Remove holiday"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="3" className="px-4 py-8 text-center text-gray-500">
                        No holidays configured.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
