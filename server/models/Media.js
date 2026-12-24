import mongoose from "mongoose";

// One thing on the homepage's "spa experience" section. Two kinds:
//   "feature": a moving clip or photo beside a written description
//   "gallery": a photo card with a short caption
const mediaSchema = new mongoose.Schema(
  {
    kind: { type: String, enum: ["feature", "gallery"], required: true },

    title: { type: String, required: true, trim: true, maxlength: 80 },
    tagline: { type: String, trim: true, maxlength: 100, default: "" }, // features only
    description: { type: String, required: true, trim: true, maxlength: 1000 }, // a feature's write-up, or a gallery caption
    benefits: { type: [String], default: [] }, // features only

    // Paths on the website, or Cloudinary addresses
    image: { type: String, default: null },
    video: { type: String, default: null },
    poster: { type: String, default: null },

    active: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

mediaSchema.index({ kind: 1, sortOrder: 1 });

export default mongoose.model("Media", mediaSchema);
