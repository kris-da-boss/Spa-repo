import mongoose from "mongoose";

// Opens the connection to MongoDB Atlas. Called once, when the server starts.
export async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error(
      "MONGODB_URI is missing. Add it in Render under Environment (or in a local .env file)."
    );
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000, // give up after 10 seconds if Atlas can't be reached
  });

  console.log("Connected to MongoDB");
}
