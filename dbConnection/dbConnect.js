

import mongoose from 'mongoose';


// const uri = "mongodb://localhost:27017/Whatsapp";
// const uri="mongodb+srv://azhar:azhar321@cluster0.se1xi8g.mongodb.net/?appName=Cluster0"
const uri = "mongodb+srv://azhar:azhar@whatsapp.lhxinam.mongodb.net/appName=whatsapp";


let isConnected = false;

async function connectDB() {

  if (isConnected) {
    console.log('-> Using existing Mongoose connection');
    return;
  }

  try {
    await mongoose.connect(uri);
    isConnected = true;
    console.log("✅ Connected to MongoDB");
  } catch (err) {
    console.error("❌ Mongoose connection error:", err);
    process.exit(1);
  }
}


export { connectDB };