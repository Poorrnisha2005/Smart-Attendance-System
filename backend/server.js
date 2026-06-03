import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import User from './models/User.js';
import Attendance from './models/Attendance.js';
import Holiday from './models/Holiday.js';
import Settings from './models/Settings.js';

const app = express();
const PORT = 5000;
const MONGO_URI = 'mongodb://127.0.0.1:27017/smart-attendance';

app.use(cors());
app.use(express.json({ limit: '10mb' }));

mongoose.connect(MONGO_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err));

// --- USERS ROUTES ---

// Get all users
app.get('/api/users', async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Save a new user
app.post('/api/users', async (req, res) => {
  try {
    const { id, name, descriptor } = req.body;
    const newUser = new User({ id, name, descriptor });
    await newUser.save();
    res.json({ success: true, user: newUser });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete a user
app.delete('/api/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await User.findOneAndDelete({ id });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- ATTENDANCE ROUTES ---

// Get all attendance records
app.get('/api/attendance', async (req, res) => {
  try {
    const records = await Attendance.find();
    res.json(records);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get attendance for a specific date
app.get('/api/attendance/:date', async (req, res) => {
  try {
    const { date } = req.params;
    const records = await Attendance.find({ date });
    res.json(records);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Mark attendance
app.post('/api/attendance', async (req, res) => {
  try {
    const { userId } = req.body;
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const currentTime = now.getTime();
    const ONE_HOUR_MS = 60 * 60 * 1000;
    
    // Find punches for this user today
    const todaysRecords = await Attendance.find({ userId, date: dateStr }).sort({ timestamp: -1 });
    
    if (todaysRecords && todaysRecords.length > 0) {
      const lastPunchTime = todaysRecords[0].timestamp;
      if (currentTime - lastPunchTime < ONE_HOUR_MS) {
        return res.json({ success: false, message: 'Duplicate Punch' });
      }
    }

    const newRecord = new Attendance({
      userId,
      date: dateStr,
      timestamp: currentTime
    });
    
    await newRecord.save();
    res.json({ success: true, message: 'Attendance marked successfully' });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- SETTINGS & HOLIDAYS ROUTES ---

app.get('/api/holidays', async (req, res) => {
  try {
    const holidays = await Holiday.find();
    res.json(holidays);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/holidays', async (req, res) => {
  try {
    const { date, reason } = req.body;
    const newHoliday = new Holiday({ date, reason });
    await newHoliday.save();
    res.json({ success: true, holiday: newHoliday });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Holiday already exists for this date.' });
    }
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/holidays/:date', async (req, res) => {
  try {
    const { date } = req.params;
    await Holiday.findOneAndDelete({ date });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/settings', async (req, res) => {
  try {
    const settings = await Settings.find();
    const settingsObj = {};
    settings.forEach(s => { settingsObj[s.key] = s.value; });
    res.json(settingsObj);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/settings', async (req, res) => {
  try {
    const updates = req.body;
    const promises = Object.keys(updates).map(key => {
      return Settings.findOneAndUpdate(
        { key },
        { value: updates[key] },
        { upsert: true, new: true }
      );
    });
    await Promise.all(promises);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
