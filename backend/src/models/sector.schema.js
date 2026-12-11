import mongoose from "mongoose";

const sectorSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name_fr: {
      type: String,
      required: true,
      trim: true,
    },
    name_ar: {
      type: String,
      required: true,
      trim: true,
    },
    active: { type: Boolean, default: true },
    geometry: {
      type: {
        type: String,
        enum: ["Polygon"],
      },
      coordinates: {
        type: [[[Number]]],
        required: true,
      },
    },
    anchor: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number],
        required: true,
      },
    },
  },
  { timestamps: true },
);

sectorSchema.index({ geometry: "2dsphere" });
const Sector = mongoose.model("Sector", sectorSchema);
export default Sector;
