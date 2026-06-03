import React, { useState, useEffect } from 'react';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { getAllUsers, deleteUser } from '../services/db';
import { Trash2 } from 'lucide-react';

export function UserManagement() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetchUsers();
  }, []);

  async function fetchUsers() {
    const allUsers = await getAllUsers();
    // Sort by name alphabetically
    allUsers.sort((a, b) => a.name.localeCompare(b.name));
    setUsers(allUsers);
  }

  const handleDelete = async (userId, userName) => {
    if (window.confirm(`Are you sure you want to completely remove ${userName} from the system?`)) {
      await deleteUser(userId);
      fetchUsers();
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto w-full pt-4">
      <Card>
        <CardHeader 
          title="User Management" 
          description="Manage all users registered in the offline database."
        />

        <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
          <table className="w-full text-sm text-left text-gray-700 dark:text-gray-300">
            <thead className="bg-gray-50 dark:bg-gray-800/50 text-gray-900 dark:text-gray-100 border-b border-gray-200 dark:border-gray-700">
              <tr>
                <th className="px-6 py-4 font-semibold">Name</th>
                <th className="px-6 py-4 font-semibold">User ID</th>
                <th className="px-6 py-4 font-semibold">Registration Date</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.length > 0 ? (
                users.map((user) => (
                  <tr key={user.id} className="border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-gray-100">{user.name}</td>
                    <td className="px-6 py-4 text-gray-400 text-xs font-mono">{user.id}</td>
                    <td className="px-6 py-4 text-gray-500">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button 
                        variant="danger" 
                        size="sm" 
                        onClick={() => handleDelete(user.id, user.name)}
                        className="flex items-center gap-2 ml-auto"
                      >
                        <Trash2 className="w-4 h-4" />
                        Remove
                      </Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-6 py-8 text-center text-gray-500">
                    No users registered yet.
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
