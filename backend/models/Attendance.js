import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    ref: 'User'
  },
  date: {
    type: String,
    required: true,
  },
  timestamp: {
    type: Number,
    required: true,
  }
});

const Attendance = mongoose.model('Attendance', attendanceSchema);
export default Attendance;
