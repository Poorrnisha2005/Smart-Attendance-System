const API_BASE_URL = 'http://localhost:5000/api';

// No longer needed for MongoDB, but kept for compatibility if used elsewhere
export async function initDB() {
  return true;
}

export async function saveUser(userId, name, descriptorArray) {
  const response = await fetch(`${API_BASE_URL}/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: userId, name, descriptor: descriptorArray }),
  });
  if (!response.ok) {
    throw new Error('Failed to save user');
  }
  return await response.json();
}

export async function getAllUsers() {
  const response = await fetch(`${API_BASE_URL}/users`);
  if (!response.ok) {
    throw new Error('Failed to fetch users');
  }
  return await response.json();
}

export async function deleteUser(userId) {
  const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('Failed to delete user');
  }
  return await response.json();
}

export async function markAttendance(userId) {
  const response = await fetch(`${API_BASE_URL}/attendance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId }),
  });
  if (!response.ok) {
    throw new Error('Failed to mark attendance');
  }
  return await response.json(); // returns { success, message }
}

export async function getAttendanceByDate(dateStr) {
  const response = await fetch(`${API_BASE_URL}/attendance/${dateStr}`);
  if (!response.ok) {
    throw new Error('Failed to fetch attendance');
  }
  return await response.json();
}

export async function getAllAttendance() {
  const response = await fetch(`${API_BASE_URL}/attendance`);
  if (!response.ok) {
    throw new Error('Failed to fetch all attendance');
  }
  return await response.json();
}

export async function getHolidays() {
  const response = await fetch(`${API_BASE_URL}/holidays`);
  if (!response.ok) throw new Error('Failed to fetch holidays');
  return await response.json();
}

export async function addHoliday(date, reason) {
  const response = await fetch(`${API_BASE_URL}/holidays`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ date, reason }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Failed to add holiday');
  return data;
}

export async function deleteHoliday(date) {
  const response = await fetch(`${API_BASE_URL}/holidays/${date}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete holiday');
  return await response.json();
}

export async function getSettings() {
  const response = await fetch(`${API_BASE_URL}/settings`);
  if (!response.ok) throw new Error('Failed to fetch settings');
  return await response.json();
}

export async function saveSettings(updates) {
  const response = await fetch(`${API_BASE_URL}/settings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  if (!response.ok) throw new Error('Failed to save settings');
  return await response.json();
}
