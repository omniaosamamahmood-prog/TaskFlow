import mongoose from "mongoose";
//"mongodb+srv://anaomnia47_db_user:dlfDGzSyWiNpaEu3@cluster0.ie7dpuw.mongodb.net/?appName=Cluster0"
const MONGODB_URI =
  "mongodb://anaomnia47_db_user:dlfDGzSyWiNpaEu3@ac-ffkpg7x-shard-00-00.ie7dpuw.mongodb.net:27017,ac-ffkpg7x-shard-00-01.ie7dpuw.mongodb.net:27017,ac-ffkpg7x-shard-00-02.ie7dpuw.mongodb.net:27017/?ssl=true&replicaSet=atlas-9vvtx3-shard-0&authSource=admin&appName=Cluster0";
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