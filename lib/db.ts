import mongoose from "mongoose";

const globalDb = globalThis as typeof globalThis & { mongoPromise?: Promise<typeof mongoose> };

export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error("Database is not configured.");
  if (!globalDb.mongoPromise) {
    globalDb.mongoPromise = mongoose.connect(uri, { maxPoolSize: 10, serverSelectionTimeoutMS: 8000 }).catch(error => {
      globalDb.mongoPromise = undefined;
      throw error;
    });
  }
  return globalDb.mongoPromise;
}
