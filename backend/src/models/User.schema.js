import mongoose from "mongoose";
const pointSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["Point"],
      default: "Point",
    },
    coordinates: {
      type: [Number],
      required: true,
      default: undefined,
      validate: {
        validator: (value) => {
          return (
            value.length === 2 &&
            Number.isFinite(value[0]) &&
            Number.isFinite(value[1]) &&
            value[0] >= -180 &&
            value[0] <= 180 &&
            value[1] >= -90 &&
            value[1] <= 90
          );
        },
        message: "Invalid geographical coordinates",
      },
    },
  },
  { _id: false },
);

const userSchema = new mongoose.Schema(
  {
    name: {
      trim: true,
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["client", "technician"],
      default: "client",
    },
    techDetails: {
      availability: {
        type: Boolean,
        default: false,
      },

      lastGeoJSON: {
        type: pointSchema,
        default: undefined,
      },
      positionUpdatedAt: {
        type: Date,
      },
    },
  },
  { timestamps: true },
);
userSchema.index({ "techDetails.lastGeoJSON": "2dsphere" });
const User = mongoose.model("User", userSchema);
export default User;
