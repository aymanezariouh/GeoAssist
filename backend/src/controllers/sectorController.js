import Sector from "../models/sector.schema.js";
import mongoose from "mongoose";
export const getAllSectors = async (req, res) => {
  try {
    const sector = await Sector.find({ active: { $ne: false } });
    return res.status(200).json({ sector });
  } catch (error) {
    return res.status(500).json({ error: "Failed to retrieve sectors" });
  }
};
export const getSectorById = async (req, res) => {
  try {
    const id = req.params.id;

    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({ error: "Invalid sector ID" });
    }

    const ourSector = await Sector.findById(id);
    if (!ourSector) {
      return res.status(404).json({ error: "Sector not found" });
    }
    return res.status(200).json({ ourSector });
  } catch (error) {
    return res.status(500).json({ error: "Failed to retrieve sector" });
  }
};
