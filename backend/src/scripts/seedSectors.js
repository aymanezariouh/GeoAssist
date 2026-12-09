import fs from "node:fs/promises";
import mongoose from "mongoose";
import dotenv from "dotenv";
import Sector from "../models/sector.schema.js";

dotenv.config();
const data = await fs.readFile(
  "./data/Nador_GeoAssist_enriched.geojson",
  "utf-8",
);
const geoJSON = JSON.parse(data);

const sectors = geoJSON.features.map((feature) => {
  return {
    code: feature.properties.code,
    name_fr: feature.properties.name_fr,
    name_ar: feature.properties.name_ar,
    category: feature.properties.category,
    geometry: feature.geometry,
    anchor: {
      type: "Point",
      coordinates: [
        feature.properties.anchor_lon,
        feature.properties.anchor_lat,
      ],
    },
  };
});
const uri = process.env.MONGODB_URI;
try {
  await mongoose.connect(uri);

  for (const sector of sectors) {
    await Sector.updateOne(
      { code: sector.code },
      { $set: sector },
      { upsert: true, runValidators: true },
    );
  }

  console.log("Sectors imported successfully");
  console.log("Total sectors:", sectors.length);
} catch (error) {
  console.error("Import failed:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
