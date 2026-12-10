import mongoose from "mongoose";
import Breakdown from "../models/breakdown.schema.js";
import Site from "../models/Site.schema.js";
import User from "../models/User.schema.js";

const isNonBlankString = (value) =>
  typeof value === "string" && value.trim().length > 0;

export const createBreakdown = async (req, res) => {
  let session;
  try {
    const clientId = req.user.userId;
    const { title, description, site, priority } = req.body || {};

    if (!isNonBlankString(title) || !isNonBlankString(description) || !site) {
      return res.status(400).json({
        error: "Title, description and site are required",
      });
    }

    if (!mongoose.isObjectIdOrHexString(site)) {
      return res.status(400).json({
        error: "Invalid site ID",
      });
    }

    if (priority !== undefined && !["low", "medium", "high"].includes(priority)) {
      return res.status(400).json({
        error: "Invalid priority",
      });
    }

    session = await mongoose.startSession();
    let breakdown;
    await session.withTransaction(async () => {
      const existingSite = await Site.findOneAndUpdate(
        { _id: site, client: clientId },
        { $inc: { breakdownVersion: 1 } },
        { session, new: true },
      );
      if (!existingSite) {
        throw new Error("SITE_NOT_FOUND");
      }

      [breakdown] = await Breakdown.create([{
        title: title.trim(),
        description: description.trim(),
        site,
        client: clientId,
        priority,
      }], { session });
    });

    return res.status(201).json({
      message: "Breakdown reported successfully",
      breakdown,
    });
  } catch (error) {
    if (error.message === "SITE_NOT_FOUND") {
      return res.status(404).json({ error: "Site not found" });
    }
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ error: "Invalid breakdown data" });
    }
    return res.status(500).json({
      error: "Failed to report breakdown",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};
export const getAllBreakdowns = async (req, res) => {
  try {
    const clientId = req.user.userId;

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
    const clientId = req.user.userId;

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
    const clientId = req.user.userId;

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
    const clientId = req.user.userId;

    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({ error: "Invalid breakdown ID" });
    }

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
