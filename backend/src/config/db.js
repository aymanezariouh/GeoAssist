import mongoose from "mongoose";

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.log("thers no uri");
  }
  await mongoose.connect(uri);
  console.log(`conected to ${uri}`);
}
export default connectDB;
