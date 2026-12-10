import Site from "../models/Site.schema.js";
import Sector from "../models/sector.schema.js";
import mongoose from "mongoose";
import Breakdown from "../models/breakdown.schema.js";

const isNonBlankString = (value) =>
  typeof value === "string" && value.trim().length > 0;

export const createSite = async (req, res) => {
  try {
    const clientId = req.user.userId;
    const { name, address, sector, location } = req.body || {};

    if (!isNonBlankString(name) || !isNonBlankString(address) || !sector || !location) {
      return res.status(400).json({
        error: "All fields are required",
      });
    }
    if (!mongoose.isObjectIdOrHexString(sector)) {
      return res.status(400).json({
        error: "Invalid sector ID",
      });
    }
    const existingSector = await Sector.findById(sector);

    if (!existingSector) {
      return res.status(404).json({
        error: "Sector not found",
      });
    }

    const coords = location.coordinates;

    if (
      location.type !== "Point" ||
      !Array.isArray(coords) ||
      coords.length !== 2 ||
      !Number.isFinite(coords[0]) ||
      !Number.isFinite(coords[1]) ||
      coords[0] < -180 ||
      coords[0] > 180 ||
      coords[1] < -90 ||
      coords[1] > 90
    ) {
      return res.status(400).json({
        error: "Invalid geographical coordinates",
      });
    }

    const matchingSector = await Sector.findOne({
      _id: sector,
      geometry: {
        $geoIntersects: {
          $geometry: {
            type: "Point",
            coordinates: location.coordinates,
          },
        },
      },
    });

    if (!matchingSector) {
      return res.status(400).json({
        error: "The location is outside the selected sector",
      });
    }
    console.log("Authenticated user:", req.user);
    const site = await Site.create({
      name,
      address,
      sector,
      client: clientId,
      location,
    });

    return res.status(201).json({
      message: "Site created successfully",
      site,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: "Failed to create site",
    });
  }
};
export const getAllSites = async (req, res) => {
  try {
    const clientId = req.user.userId;

    const sites = await Site.find({
      client: clientId,
    })
      .populate("sector", "code name_fr name_ar")
      .populate("client", "name");

    console.log("Authenticated user:", req.user);
    console.log("Client ID:", clientId);
    console.log("Sites:", sites);

    return res.status(200).json({ sites });
  } catch (error) {
    return res.status(500).json({
      error: "Failed to retrieve sites",
    });
  }
};
export const getSiteById = async (req, res) => {
  try {
    const id = req.params.id;
    const clientId = req.user.userId;

    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        error: "Invalid site ID",
      });
    }
    const site = await Site.findOne({
      _id: id,
      client: clientId,
    });
    if (!site) {
      return res.status(404).json({
        error: "Site not found",
      });
    }

    return res.status(200).json({ site });
  } catch (error) {
    return res.status(500).json({
      error: "Failed to retrieve site",
    });
  }
};
export const updateSite = async (req, res) => {
  try {
    const id = req.params.id;
    const clientId = req.user.userId;
    const { name, address } = req.body || {};

    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        error: "Invalid site ID",
      });
    }

    const updates = {};
    if (name !== undefined) {
      if (!isNonBlankString(name)) {
        return res.status(400).json({ error: "Name must be a nonempty string" });
      }
      updates.name = name.trim();
    }
    if (address !== undefined) {
      if (!isNonBlankString(address)) {
        return res.status(400).json({ error: "Address must be a nonempty string" });
      }
      updates.address = address.trim();
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        error: "Name or address is required",
      });
    }

    const site = await Site.findOneAndUpdate(
      { _id: id, client: clientId },
      { $set: updates },
      { new: true, runValidators: true },
    );

    if (!site) {
      return res.status(404).json({
        error: "Site not found",
      });
    }

    return res.status(200).json({
      message: "Site updated successfully",
      site,
    });
  } catch (error) {
    return res.status(500).json({
      error: "Failed to update site",
    });
  }
};
export const deleteSite = async (req, res) => {
  let session;
  try {
    const id = req.params.id;
    const clientId = req.user.userId;

    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        error: "Invalid site ID",
      });
    }

    session = await mongoose.startSession();
    await session.withTransaction(async () => {
      // Creating a breakdown also writes this site in its transaction.
      // The shared write makes either concurrent operation retry.
      const site = await Site.findOneAndDelete(
        { _id: id, client: clientId },
        { session },
      );
      if (!site) {
        throw new Error("SITE_NOT_FOUND");
      }

      const hasBreakdowns = await Breakdown.exists({ site: id }).session(session);
      if (hasBreakdowns) {
        throw new Error("SITE_HAS_BREAKDOWNS");
      }
    });

    return res.status(200).json({
      message: "Site deleted successfully",
    });
  } catch (error) {
    if (error.message === "SITE_NOT_FOUND") {
      return res.status(404).json({ error: "Site not found" });
    }
    if (error.message === "SITE_HAS_BREAKDOWNS") {
      return res.status(409).json({
        error: "Cannot delete a site with existing breakdowns",
      });
    }
    return res.status(500).json({
      error: "Failed to delete site",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};
