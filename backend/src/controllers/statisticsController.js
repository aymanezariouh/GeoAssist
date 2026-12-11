import mongoose from "mongoose";
import Breakdown from "../models/breakdown.schema.js";
import Sector from "../models/sector.schema.js";

function parseDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? null : date;
}

export const sectorStatistics = async (req, res) => {
  const { start, end } = req.query;
  if ((start && !parseDate(start)) || (end && !parseDate(end))) {
    return res.status(400).json({ error: "Dates must use YYYY-MM-DD" });
  }
  if (start && end && start > end) return res.status(400).json({ error: "Start date must be before end date" });
  const createdAt = {};
  if (start) createdAt.$gte = parseDate(start);
  if (end) {
    const dayAfter = parseDate(end);
    dayAfter.setUTCDate(dayAfter.getUTCDate() + 1);
    createdAt.$lt = dayAfter;
  }
  try {
    const rows = await Breakdown.aggregate([
      { $match: { client: new mongoose.Types.ObjectId(req.user.userId), ...(Object.keys(createdAt).length ? { createdAt } : {}) } },
      // Existing breakdowns predate the snapshot fields; the lookups keep their statistics visible.
      { $lookup: { from: "sites", localField: "site", foreignField: "_id", as: "siteData" } },
      { $lookup: { from: "missions", localField: "_id", foreignField: "breakdown", as: "missionData" } },
      { $set: {
        sectorId: { $ifNull: ["$sector", { $arrayElemAt: ["$siteData.sector", 0] }] },
        completion: { $ifNull: ["$resolvedAt", { $max: "$missionData.completedAt" }] },
      } },
      { $group: {
        _id: "$sectorId",
        total: { $sum: 1 },
        completed: { $sum: { $cond: [{ $eq: ["$status", "resolved"] }, 1, 0] } },
        averageMinutes: { $avg: { $cond: [
          { $and: [{ $eq: ["$status", "resolved"] }, { $ne: ["$completion", null] }] },
          { $divide: [{ $subtract: ["$completion", "$createdAt"] }, 60000] },
          null,
        ] } },
      } },
      { $project: { _id: 0, sectorId: "$_id", total: 1, completed: 1, averageMinutes: { $round: ["$averageMinutes", 1] } } },
      { $sort: { total: -1 } },
    ]);
    const sectors = await Sector.find({ _id: { $in: rows.map((row) => row.sectorId).filter(Boolean) } }).select("name_fr code");
    const names = new Map(sectors.map((sector) => [String(sector.id), sector.name_fr]));
    return res.json({ statistics: rows.map((row) => ({ ...row, sectorName: names.get(String(row.sectorId)) || "Unknown sector" })) });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to load statistics" });
  }
};
