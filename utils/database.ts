import mongoose from "mongoose";

let isConnected = false;

export async function connectToDB(): Promise<void> {
  mongoose.set("strictQuery", true);
  if (isConnected) return;

  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set");

  await mongoose.connect(uri, { dbName: "filmDB" });
  isConnected = true;
}
