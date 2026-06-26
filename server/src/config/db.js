import mongoose from 'mongoose';
import { env } from './env.js';

/**
 * Connect to MongoDB. Used by the running server; tests connect to an
 * in-memory instance directly (see tests/setup.js).
 */
export async function connectDB(uri = env.mongoUri) {
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  return mongoose.connection;
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
