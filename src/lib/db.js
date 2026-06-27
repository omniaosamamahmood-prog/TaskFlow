import mongoose from "mongoose";
const MONGODB_URI =
  "mongodb+srv://anaomnia47_db_user:dlfDGzSyWiNpaEu3@cluster0.ie7dpuw.mongodb.net/?appName=Cluster0";
  if (!MONGODB_URI) {
    throw new Error("Please define MONGODB_URI");
  }
  
  let cached = global.mongoose || { conn: null, promise: null };
  export async function connectDB() {
    if (cached.conn) return cached.conn;
  
    if (!cached.promise) {
      cached.promise = mongoose.connect(MONGODB_URI).then((mongoose) => mongoose);
    }
  
    cached.conn = await cached.promise;
    return cached.conn;
  }