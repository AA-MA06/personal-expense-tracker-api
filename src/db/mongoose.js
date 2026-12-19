import mongoose, { connect } from 'mongoose';

const MONGODB_URL =
  process.env.MONGODB_URL || 'mongodb://127.0.0.1:27017/expense-tracker';

export default function connectToDatabase() {
  connect(MONGODB_URL)
    .then(() => {
      console.log(`Connected to MongoDB: ${MONGODB_URL}`);
    })
    .catch((error) => {
      console.error('MongoDB connection error:', error.message);
    });
}