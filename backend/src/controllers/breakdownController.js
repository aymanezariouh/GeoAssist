import mongoose from "mongoose";
import Breakdown from "../models/breakdown.schema.js";
import Site from "../models/Site.schema.js";

export const createBreakdown = async (req, res) => {
  try {
    const clientId = req.user.id;
    const { title, description, site, priority } = req.body || {};

    if (!title || !description || !site) {
      return res.status(400).json({
        error: "Title, description and site are required",
      });
    }

    if (!mongoose.isObjectIdOrHexString(site)) {
      return res.status(400).json({
        error: "Invalid site ID",
      });
    }

    const existingSite = await Site.findOne({
      _id: site,
      client: clientId,
    });

    if (!existingSite) {
      return res.status(404).json({
        error: "Site not found",
      });
    }

    if (priority && !["low", "medium", "high"].includes(priority)) {
      return res.status(400).json({
        error: "Invalid priority",
      });
    }

    const breakdown = await Breakdown.create({
      title,
      description,
      site,
      client: clientId,
      priority,
    });

    return res.status(201).json({
      message: "Breakdown reported successfully",
      breakdown,
    });
  } catch (error) {
    return res.status(500).json({
      error: "Failed to report breakdown",
    });
  }
};
export const getAllBreakdowns = async (req, res) => {
  try {
    const clientId = req.user.id;

    const breakdowns = await Breakdown.find({
      client: clientId,
    }).populate("site", "name address location");

    return res.status(200).json({ breakdowns });
  } catch (error) {
    return res.status(500).json({
      error: "Failed to retrieve breakdowns",
    });
  }
};
