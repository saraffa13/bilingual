import nextEnv from "@next/env";
import mongoose from "mongoose";
nextEnv.loadEnvConfig(process.cwd());
const timer = setTimeout(() => { console.error("Database connection timed out. Check network access and the MongoDB IP allowlist."); process.exit(1); }, 15000);
try {
  if (!process.env.MONGO_URI) throw new Error("MISSING_URI");
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000, connectTimeoutMS: 8000 });
  await mongoose.connection.db.admin().ping();
  console.log("MongoDB connection and ping succeeded.");
} catch (error) {
  console.error(`MongoDB check failed (${error.name || "Error"}; code ${error.code || "unavailable"}). Check MONGO_URI, network access, and the database IP allowlist.`);
  process.exitCode = 1;
} finally { clearTimeout(timer); await mongoose.disconnect(); }
