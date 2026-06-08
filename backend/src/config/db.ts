import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/zkqsecureauth';
    await mongoose.connect(mongoURI);
    console.log('MongoDB Connected successfully.');
  } catch (err: any) {
    console.error('Error connecting to MongoDB:', err.message);
    console.log('Running in memory-only mode for demo purposes.');
  }
};

export default connectDB;
