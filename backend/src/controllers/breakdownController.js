import mongoose from "mongoose";
import Breakdown from "../models/breakdown.schema.js";
import Site from "../models/Site.schema.js";
import User from "../models/User.schema.js";
import Mission from "../models/missionSchema.js";
import Sector from "../models/sector.schema.js";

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
      const activeSector = await Sector.exists({ _id: existingSite.sector, active: { $ne: false } }).session(session);
      if (!activeSector) throw new Error("SECTOR_INACTIVE");

      [breakdown] = await Breakdown.create([{
        title: title.trim(),
        description: description.trim(),
        site,
        client: clientId,
        priority,
        sector: existingSite.sector,
        location: existingSite.location,
        history: [{ status: "pending", actor: clientId }],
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
    if (error.message === "SECTOR_INACTIVE") return res.status(409).json({ error: "This sector no longer accepts breakdowns" });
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
    const { status, sector } = req.query;
    if (status && !["pending", "assigned", "in_progress", "resolved", "cancelled"].includes(status)) return res.status(400).json({ error: "Invalid status" });
    if (sector && !mongoose.isObjectIdOrHexString(sector)) return res.status(400).json({ error: "Invalid sector ID" });

    const breakdowns = await Breakdown.find({
      client: clientId,
      ...(status ? { status } : {}),
      ...(sector ? { sector } : {}),
    }).populate("site", "name address location").populate("notes.author", "name role").populate("history.actor", "name role");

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
    }).populate("site", "name address location").populate("notes.author", "name role").populate("history.actor", "name role");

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
        $push: { history: { status: "cancelled", actor: clientId } },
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

export const addBreakdownNote = async (req, res) => {
  try {
    const id = req.params.id;
    const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
    if (!mongoose.isObjectIdOrHexString(id) || typeof text !== "string" || text.length < 1 || text.length > 1000) {
      return res.status(400).json({ error: "A note of 1 to 1000 characters is required" });
    }
    const allowedBreakdowns = req.user.role === "technician"
      ? await Mission.find({ technician: req.user.userId, status: { $nin: ["rejected", "cancelled"] } }).distinct("breakdown")
      : [];
    const ownership = req.user.role === "client"
      ? { client: req.user.userId }
      : { _id: { $in: allowedBreakdowns } };
    const breakdown = await Breakdown.findOneAndUpdate(
      { _id: id, ...ownership, status: { $nin: ["resolved", "cancelled"] } },
      { $push: { notes: { text, author: req.user.userId } } },
      { new: true, runValidators: true },
    );
    if (!breakdown) return res.status(404).json({ error: "Open breakdown not found or access denied" });
    return res.status(201).json({ breakdown });
  } catch (error) {
    return res.status(500).json({ error: "Failed to add note" });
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
    const busyTechnicians = await Mission.distinct("technician", { status: { $in: ["pending", "accepted", "in_progress"] } });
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
            _id: { $nin: busyTechnicians },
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
          "techDetails.lastGeoJSON": 1,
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
