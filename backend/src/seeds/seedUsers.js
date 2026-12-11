import mongoose from "mongoose";
import User from "../models/User.schema.js";
import bcrypt from "bcrypt";
import dotenv from "dotenv";
import connectDB from "../config/db.js";
dotenv.config();
const clientPassword = process.env.SEED_CLIENT_PASSWORD;
const technicianPassword = process.env.SEED_TECH_PASSWORD;
const users = [
  {
    name: "Client 1",
    email: "client1@geoassist.test",
    password: clientPassword,
    role: "client",
  },
  {
    name: "Client 2",
    email: "client2@geoassist.test",
    password: clientPassword,
    role: "client",
  },
  {
    name: "Technician 1",
    email: "tech1@geoassist.test",
    password: technicianPassword,
    role: "technician",
  },
  {
    name: "Technician 2",
    email: "tech2@geoassist.test",
    password: technicianPassword,
    role: "technician",
  },
];

const seedUsers = async () => {
  try {
    if (!clientPassword || !technicianPassword) throw new Error("Set SEED_CLIENT_PASSWORD and SEED_TECH_PASSWORD before seeding users");
    await connectDB();
    for (const user of users) {
      const existing = await User.findOne({ email: user.email });
      if (!existing) {
        await User.create({
          name: user.name,
          email: user.email,
          passwordHash: await bcrypt.hash(user.password, 10),
          role: user.role,
        });
        console.log(`created ${user.email}`);
      } else {
        console.log(`skipped ${user.email}`);
      }
    }
    console.log("Seeding completed");
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedUsers();
