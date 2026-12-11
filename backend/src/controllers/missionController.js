import mongoose from "mongoose";
import Mission from "../models/missionSchema.js";
import Breakdown from "../models/breakdown.schema.js";
import User from "../models/User.schema.js";
import Site from "../models/Site.schema.js";

function distanceMeters([lon1, lat1], [lon2, lat2]) {
  const rad = (degrees) => degrees * Math.PI / 180;
  const deltaLat = rad(lat2 - lat1);
  const deltaLon = rad(lon2 - lon1);
  const a = Math.sin(deltaLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(deltaLon / 2) ** 2;
  return 6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export const assignMission = async (req, res) => {
  let session;

  try {
    const claiming = req.user.role === "technician";
    const { breakdownId } = req.body || {};
    const technicianId = claiming ? req.user.userId : req.body?.technicianId;
    const radiusKm = claiming ? Number(req.body?.radiusKm ?? 5) : 5;

    if (
      !mongoose.isObjectIdOrHexString(breakdownId) ||
      !mongoose.isObjectIdOrHexString(technicianId)
    ) {
      return res.status(400).json({
        error: "Invalid breakdown or technician ID",
      });
    }
    if (!Number.isFinite(radiusKm) || radiusKm < 0.1 || radiusKm > 50) {
      return res.status(400).json({ error: "Radius must be between 0.1 and 50 km" });
    }

    session = await mongoose.startSession();

    let mission;

    await session.withTransaction(async () => {
      // 1. Verify and update the breakdown
      const breakdown = await Breakdown.findOneAndUpdate(
        {
          _id: breakdownId,
          ...(claiming ? {} : { client: req.user.userId }),
          status: "pending",
        },
        {
          $set: { status: "assigned" },
          $push: { history: { status: "assigned", actor: req.user.userId } },
        },
        { session, new: true, runValidators: true },
      );

      if (!breakdown) {
        throw new Error("BREAKDOWN_NOT_AVAILABLE");
      }

      const existingMission = await Mission.exists({ technician: technicianId, status: { $in: ["pending", "accepted", "in_progress"] } }).session(session);
      if (existingMission) throw new Error("TECHNICIAN_NOT_AVAILABLE");

      // 2. Verify and reserve the technician
      const technician = await User.findOneAndUpdate(
        {
          _id: technicianId,
          role: "technician",
          "techDetails.availability": true,
        },
        {
          $set: { "techDetails.availability": false },
        },
        { session, new: true, runValidators: true },
      );

      if (!technician) {
        throw new Error("TECHNICIAN_NOT_AVAILABLE");
      }

      const site = !breakdown.location?.coordinates?.length
        ? await Site.findById(breakdown.site).session(session)
        : null;
      const point = breakdown.location?.coordinates?.length ? breakdown.location.coordinates : site?.location?.coordinates;
      const technicianPoint = technician.techDetails?.lastGeoJSON?.coordinates;
      if (!point || !technicianPoint || distanceMeters(point, technicianPoint) > radiusKm * 1000) {
        throw new Error("TECHNICIAN_OUT_OF_RANGE");
      }

      // 3. Create the mission
      const missions = await Mission.create(
        [
          {
            breakdown: breakdownId,
            technician: technicianId,
            client: breakdown.client,
            status: "pending",
          },
        ],
        { session },
      );

      mission = missions[0];
    });

    return res.status(201).json({
      message: "Mission assigned successfully",
      mission,
    });
  } catch (error) {
    if (error.message === "BREAKDOWN_NOT_AVAILABLE") {
      return res.status(409).json({
        error: "Breakdown not found or no longer available",
      });
    }

    if (error.message === "TECHNICIAN_NOT_AVAILABLE") {
      return res.status(409).json({
        error: "Technician is not available",
      });
    }
    if (error.message === "TECHNICIAN_OUT_OF_RANGE") {
      return res.status(409).json({ error: "Technician must have a location within the selected radius" });
    }

    console.error(error);

    return res.status(500).json({
      error: "Failed to assign mission",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};
const changeMissionStatus = async (req, res, currentStatus, newStatus) => {
  let session;

  try {
    const id = req.params.id;
    const technicianId = req.user.userId;

    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        error: "Invalid mission ID",
      });
    }

    session = await mongoose.startSession();

    let mission;

    await session.withTransaction(async () => {
      const updates = {
        status: newStatus,
      };

      if (newStatus === "in_progress") {
        updates.startedAt = new Date();
      }

      if (newStatus === "completed") {
        updates.completedAt = new Date();
      }

      mission = await Mission.findOneAndUpdate(
        {
          _id: id,
          technician: technicianId,
          status: currentStatus,
        },
        { $set: updates },
        { session, new: true, runValidators: true },
      );

      if (!mission) {
        throw new Error("INVALID_TRANSITION");
      }

      const breakdownStatuses = {
        rejected: "pending",
        in_progress: "in_progress",
        completed: "resolved",
      };

      const expectedBreakdownStatuses = {
        rejected: "assigned",
        in_progress: "assigned",
        completed: "in_progress",
      };

      if (newStatus === "accepted") {
        const breakdown = await Breakdown.findOneAndUpdate(
          { _id: mission.breakdown, status: "assigned" },
          { $push: { history: { status: "accepted", actor: technicianId } } },
          { session, new: true },
        );
        if (!breakdown) throw new Error("INVALID_TRANSITION");
      }

      if (breakdownStatuses[newStatus]) {
        const breakdown = await Breakdown.findOneAndUpdate(
          {
            _id: mission.breakdown,
            status: expectedBreakdownStatuses[newStatus],
          },
          {
            $set: { status: breakdownStatuses[newStatus], ...(newStatus === "completed" ? { resolvedAt: updates.completedAt } : {}) },
            $push: { history: newStatus === "rejected"
              ? { $each: [{ status: "rejected", actor: technicianId }, { status: "pending", actor: technicianId }] }
              : { status: breakdownStatuses[newStatus], actor: technicianId } },
          },
          { session, new: true, runValidators: true },
        );

        if (!breakdown) {
          throw new Error("INVALID_TRANSITION");
        }
      }

      if (newStatus === "completed" || newStatus === "rejected") {
        await User.updateOne(
          { _id: technicianId, role: "technician" },
          {
            $set: {
              "techDetails.availability": true,
            },
          },
          { session, runValidators: true },
        );
      }
    });

    return res.status(200).json({
      message: `Mission ${newStatus} successfully`,
      mission,
    });
  } catch (error) {
    if (error.message === "INVALID_TRANSITION") {
      return res.status(409).json({
        error: "Mission unavailable or invalid status transition",
      });
    }

    console.error(error);

    return res.status(500).json({
      error: "Failed to update mission",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};
export const acceptMission = (req, res) => {
  return changeMissionStatus(req, res, "pending", "accepted");
};

export const rejectMission = (req, res) => {
  return changeMissionStatus(req, res, "pending", "rejected");
};

export const startMission = (req, res) => {
  return changeMissionStatus(req, res, "accepted", "in_progress");
};

export const completeMission = (req, res) => {
  return changeMissionStatus(req, res, "in_progress", "completed");
};
export const getAllMissions = async (req, res) => {
  try {
    const userId = req.user.userId;
    const role = req.user.role;

    const filter =
      role === "client" ? { client: userId } : { technician: userId };

    const missions = await Mission.find(filter)
      .populate("breakdown", "title description priority status notes history location")
      .populate("technician", "name")
      .populate("client", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({ missions });
  } catch (error) {
    return res.status(500).json({
      error: "Failed to retrieve missions",
    });
  }
};
export const getMissionById = async (req, res) => {
  try {
    const id = req.params.id;
    const userId = req.user.userId;
    const role = req.user.role;

    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        error: "Invalid mission ID",
      });
    }

    const filter =
      role === "client" ? { client: userId } : { technician: userId };

    const mission = await Mission.findOne({
      _id: id,
      ...filter,
    })
      .populate("breakdown", "title description priority status notes history location")
      .populate("technician", "name")
      .populate("client", "name");

    if (!mission) {
      return res.status(404).json({
        error: "Mission not found",
      });
    }

    return res.status(200).json({ mission });
  } catch (error) {
    return res.status(500).json({
      error: "Failed to retrieve mission",
    });
  }
};
