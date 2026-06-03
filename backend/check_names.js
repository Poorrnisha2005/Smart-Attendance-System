import mongoose from 'mongoose';

const MONGO_URI = 'mongodb://127.0.0.1:27017/smart-attendance';

async function checkDb() {
  try {
    await mongoose.connect(MONGO_URI);
    const users = await mongoose.connection.db.collection('users').find({}).toArray();
    console.log('User names in DB:', users.map(u => ({ id: u.id, name: u.name })));
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

checkDb();
