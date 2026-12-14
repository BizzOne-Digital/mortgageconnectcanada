// Usage: npm run create-admin
// Reads ADMIN_EMAIL and ADMIN_INITIAL_PASSWORD from .env.local (or the environment).
// Creates the admin account, or resets its password if it already exists.
import "./_env";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { AdminUser } from "../src/models/AdminUser";

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_INITIAL_PASSWORD;
  const name = process.env.ADMIN_NAME || "Administrator";
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set.");
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("ADMIN_EMAIL is missing or invalid.");
  if (!password || password.length < 12 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) throw new Error("ADMIN_INITIAL_PASSWORD must be 12+ characters with letters and numbers.");
  await mongoose.connect(process.env.MONGODB_URI);
  const passwordHash = await bcrypt.hash(password, 12);
  const existing = await AdminUser.findOne({ email });
  if (existing) {
    existing.passwordHash = passwordHash;
    existing.isActive = true;
    await existing.save();
    console.log(`Updated password for existing admin ${email}.`);
  } else {
    await AdminUser.create({ name, email, passwordHash, role: "owner" });
    console.log(`Created admin ${email}.`);
  }
  console.log("Remove ADMIN_INITIAL_PASSWORD from your environment now that the account exists.");
  await mongoose.disconnect();
}
main().catch((e) => { console.error("Error:", e.message); process.exit(1); });
