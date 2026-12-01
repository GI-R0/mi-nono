import mongoose from "mongoose";

const photoSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    imagen: {
      type: String,
      required: true,
    },
    tamanoBytes: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Photo", photoSchema);