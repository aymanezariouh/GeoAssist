import User from "../models/User.schema.js";
import Mission from "../models/missionSchema.js";

export const updateLocation = async (req, res) => {
  try {
    const technicianId = req.user.id;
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
  try {
    const technicianId = req.user.id;
    const { availability } = req.body || {};

    if (typeof availability !== "boolean") {
      return res.status(400).json({
        error: "Availability must be a boolean",
      });
    }
    if (availability === true) {
      const activeMission = await Mission.exists({
        technician: technicianId,
        status: {
          $in: ["pending", "accepted", "in_progress"],
        },
      });

      if (activeMission) {
        return res.status(409).json({
          error: "You already have an active mission",
        });
      }
    }
    const technician = await User.findByIdAndUpdate(
      technicianId,
      {
        $set: {
          "techDetails.availability": availability,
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
      message: "Availability updated successfully",
      technician,
    });
  } catch (error) {
    return res.status(500).json({
      error: "Failed to update availability",
    });
  }
};
