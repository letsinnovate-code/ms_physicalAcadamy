import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/msphysicalacademy';
    const conn = await mongoose.connect(mongoURI);
    console.log(`[database]: MongoDB connected successfully to: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[database]: Error connecting to MongoDB:`, error);
    process.exit(1);
  }
};
export default connectDB;
