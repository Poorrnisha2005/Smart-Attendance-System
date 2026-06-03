import mongoose from 'mongoose';

const holidaySchema = new mongoose.Schema({
  date: { 
    type: String, 
    required: true, 
    unique: true // Format: YYYY-MM-DD
  },
  reason: { 
    type: String,
    default: 'Holiday'
  }
});

export default mongoose.model('Holiday', holidaySchema);
