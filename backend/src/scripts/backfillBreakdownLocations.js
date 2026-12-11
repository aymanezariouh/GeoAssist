import "dotenv/config";
import mongoose from "mongoose";
import Breakdown from "../models/breakdown.schema.js";
import Site from "../models/Site.schema.js";
import connectDB from "../config/db.js";

try {
  await connectDB();
  const oldBreakdowns = await Breakdown.find({ $or: [{ location: { $exists: false } }, { sector: { $exists: false } }] });
  let updated = 0;
  for (const breakdown of oldBreakdowns) {
    const site = await Site.findById(breakdown.site);
    if (!site) continue;
    if (!breakdown.location?.coordinates?.length) breakdown.location = site.location;
    if (!breakdown.sector) breakdown.sector = site.sector;
    await breakdown.save();
    updated += 1;
  }
  console.log(`Backfilled ${updated} breakdowns`);
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
