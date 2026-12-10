import mongoose from "mongoose";
import Breakdown from "../models/breakdown.schema.js";
import Site from "../models/Site.schema.js";
import User from "../models/User.schema.js";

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
export const getBreakdownById = async (req, res) => {
  try {
    const id = req.params.id;
    const clientId = req.user.id;

    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        error: "Invalid breakdown ID",
      });
    }

    const breakdown = await Breakdown.findOne({
      _id: id,
      client: clientId,
    }).populate("site", "name address location");

    if (!breakdown) {
      return res.status(404).json({
        error: "Breakdown not found",
      });
    }

    return res.status(200).json({ breakdown });
  } catch (error) {
    return res.status(500).json({
      error: "Failed to retrieve breakdown",
    });
  }
};
export const cancelBreakdown = async (req, res) => {
  try {
    const id = req.params.id;
    const clientId = req.user.id;

    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        error: "Invalid breakdown ID",
      });
    }

    const breakdown = await Breakdown.findOneAndUpdate(
      {
        _id: id,
        client: clientId,
        status: "pending",
      },
      {
        $set: { status: "cancelled" },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!breakdown) {
      return res.status(404).json({
        error: "No cancellable breakdown found",
      });
    }

    return res.status(200).json({
      message: "Breakdown cancelled successfully",
      breakdown,
    });
  } catch (error) {
    return res.status(500).json({
      error: "Failed to cancel breakdown",
    });
  }
};
export const findNearbyTechnicians = async (req, res) => {
  try {
    const id = req.params.id;
    const clientId = req.user.id;

    const breakdown = await Breakdown.findOne({
      _id: id,
      client: clientId,
    }).populate("site", "location");
    if (!breakdown || !breakdown.site) {
      return res.status(404).json({
        error: "Breakdown or site not found",
      });
    }

    const coordinates = breakdown.site.location.coordinates;
    const technicians = await User.aggregate([
      {
        $geoNear: {
          near: {
            type: "Point",
            coordinates: coordinates,
          },
          key: "techDetails.lastGeoJSON",
          distanceField: "distance",
          spherical: true,
          maxDistance: 5000,
          query: {
            role: "technician",
            "techDetails.availability": true,
          },
        },
      },
      {
        $limit: 5,
      },
      {
        $project: {
          name: 1,
          distance: 1,
          "techDetails.availability": 1,
        },
      },
    ]);
    return res.status(200).json({ technicians });
  } catch (error) {
    return res.status(500).json({
      error: "Failed to find nearby technicians",
    });
  }
};
