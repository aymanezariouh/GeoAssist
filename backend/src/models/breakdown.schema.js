import mongoose from "mongoose";

const breakdownSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    site: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Site",
      required: true,
    },
    sector: { type: mongoose.Schema.Types.ObjectId, ref: "Sector" },
    location: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], default: undefined },
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    status: {
      type: String,
      enum: ["pending", "assigned", "in_progress", "resolved", "cancelled"],
      default: "pending",
    },
    resolvedAt: Date,
    notes: [{ text: { type: String, required: true, maxlength: 1000 }, author: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, createdAt: { type: Date, default: Date.now } }],
    history: [{ status: { type: String, required: true }, actor: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, createdAt: { type: Date, default: Date.now } }],
  },
  { timestamps: true },
);

breakdownSchema.index({ location: "2dsphere" });

const Breakdown = mongoose.model("Breakdown", breakdownSchema);
export default Breakdown;
