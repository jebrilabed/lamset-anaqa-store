import { Admin } from "../models/Admin.js";
import { StoreSettings } from "../models/StoreSettings.js";
import { env } from "../config/env.js";
import { connectDatabase } from "../config/db.js";
import mongoose from "mongoose";

export async function ensureInitialData(): Promise<void> {
  // 1. Ensure initial Admin exists
  const existingAdmin = await Admin.findOne({ email: env.adminEmail.toLowerCase() });
  if (!existingAdmin) {
    await Admin.create({
      name: env.adminName,
      email: env.adminEmail.toLowerCase(),
      password: env.adminPassword,
      role: "super_admin",
    });
    console.log(`Seeded initial admin: ${env.adminEmail}`);
  }

  // 2. Ensure StoreSettings singleton exists
  const existingSettings = await StoreSettings.findOne();
  if (!existingSettings) {
    await StoreSettings.create({});
    console.log("Seeded default store settings");
  }
}

const isDirectRun = process.argv[1]?.includes("seedData");
if (isDirectRun) {
  connectDatabase()
    .then(() => ensureInitialData())
    .then(() => mongoose.disconnect())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
