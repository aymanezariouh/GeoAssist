import User from "../models/User.schema.js";
import Mission from "../models/missionSchema.js";
import mongoose from "mongoose";
import Breakdown from "../models/breakdown.schema.js";

export const updateLocation = async (req, res) => {
  try {
    const technicianId = req.user.userId;
    const { coordinates } = req.body || {};

    if (
      !Array.isArray(coordinates) ||
      coordinates.length !== 2 ||
      !Number.isFinite(coordinates[0]) ||
      !Number.isFinite(coordinates[1]) ||
      coordinates[0] < -180 ||
      coordinates[0] > 180 ||
      coordinates[1] < -90 ||
      coordinates[1] > 90
    ) {
      return res.status(400).json({
        error: "Invalid coordinates",
      });
    }

    const technician = await User.findByIdAndUpdate(
      technicianId,
      {
        $set: {
          "techDetails.lastGeoJSON": {
            type: "Point",
            coordinates,
          },
          "techDetails.positionUpdatedAt": new Date(),
        },
      },
      { new: true, runValidators: true },
    ).select("-passwordHash");

    if (!technician) {
      return res.status(404).json({
        error: "Technician not found",
      });
    }

    return res.status(200).json({
      message: "Location updated successfully",
      technician,
    });
  } catch (error) {
    return res.status(500).json({
      error: "Failed to update location",
    });
  }
};
export const updateAvailability = async (req, res) => {
  let session;
  try {
    const technicianId = req.user.userId;
    const { availability } = req.body || {};

    if (typeof availability !== "boolean") {
      return res.status(400).json({
        error: "Availability must be a boolean",
      });
    }
    session = await mongoose.startSession();
    let technician;
    await session.withTransaction(async () => {
      if (availability === true) {
        const activeMission = await Mission.exists({
          technician: technicianId,
          status: { $in: ["pending", "accepted", "in_progress"] },
        }).session(session);
        if (activeMission) {
          throw new Error("ACTIVE_MISSION");
        }
      }

      // Assignment writes this same User document in its transaction.
      // A conflict retries the mission check against the committed state.
      technician = await User.findOneAndUpdate(
        { _id: technicianId, role: "technician" },
        { $set: { "techDetails.availability": availability } },
        { session, new: true, runValidators: true },
      ).select("-passwordHash");
      if (!technician) {
        throw new Error("TECHNICIAN_NOT_FOUND");
      }
    });

    return res.status(200).json({
      message: "Availability updated successfully",
      technician,
    });
  } catch (error) {
    if (error.message === "ACTIVE_MISSION") {
      return res.status(409).json({ error: "You already have an active mission" });
    }
    if (error.message === "TECHNICIAN_NOT_FOUND") {
      return res.status(404).json({ error: "Technician not found" });
    }
    return res.status(500).json({
      error: "Failed to update availability",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

export const getNearbyBreakdowns = async (req, res) => {
  const radiusKm = Number(req.query.radiusKm ?? 5);
  if (!Number.isFinite(radiusKm) || radiusKm < 0.1 || radiusKm > 50) {
    return res.status(400).json({ error: "Radius must be between 0.1 and 50 km" });
  }
  try {
    const technician = await User.findById(req.user.userId);
    if (!technician || !technician.techDetails?.availability || !technician.techDetails?.lastGeoJSON?.coordinates) {
      return res.status(409).json({ error: "Set your location and availability before searching" });
    }
    const active = await Mission.exists({ technician: req.user.userId, status: { $in: ["pending", "accepted", "in_progress"] } });
    if (active) return res.status(409).json({ error: "Finish your active mission before searching" });
    const breakdowns = await Breakdown.aggregate([
      { $geoNear: {
        near: technician.techDetails.lastGeoJSON,
        key: "location",
        distanceField: "distanceMeters",
        maxDistance: radiusKm * 1000,
        spherical: true,
        query: { status: "pending" },
      } },
      { $limit: 5 },
      { $project: { title: 1, description: 1, priority: 1, location: 1, site: 1, distanceKm: { $round: [{ $divide: ["$distanceMeters", 1000] }, 2] } } },
    ]);
    return res.json({ breakdowns });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to search nearby breakdowns" });
  }
};
