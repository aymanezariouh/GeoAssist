import mongoose from "mongoose";

const missionSchema = new mongoose.Schema(
  {
    breakdown: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Breakdown",
      required: true,
    },
    technician: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: [
        "pending",
        "accepted",
        "rejected",
        "in_progress",
        "completed",
        "cancelled",
      ],
      default: "pending",
    },
    startedAt: {
      type: Date,
    },
    completedAt: {
      type: Date,
    },
  },
  { timestamps: true },
);

const Mission = mongoose.model("Mission", missionSchema);

export default Mission;
