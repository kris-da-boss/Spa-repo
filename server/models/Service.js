import mongoose from "mongoose";

// A Schema describes what a service looks like and which values are allowed.
// Mongoose refuses to save anything that breaks these rules.
const serviceSchema = new mongoose.Schema(
  {
    // Used in web addresses, e.g. /services/hot-stone-massage
    slug: {
      type: String,
      required: true,
      unique: true, // no two services may share a slug
      lowercase: true,
      trim: true,
      match: /^[a-z0-9-]+$/,
    },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    summary: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    benefits: { type: [String], default: [] },
    expect: { type: [String], default: [] }, // the "what to expect" steps

    duration: { type: Number, required: true, min: 5, max: 480 }, // minutes
    price: { type: Number, required: true, min: 0 }, // Naira

    image: { type: String, default: null },
    video: { type: String, default: null },
    poster: { type: String, default: null },

    featured: { type: Boolean, default: false }, // show on the homepage
    active: { type: Boolean, default: true }, // hide without deleting
    sortOrder: { type: Number, default: 0 }, // lower numbers appear first
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

// The Model is the tool we use to read and write the "services" collection.
const Service = mongoose.model("Service", serviceSchema);

export default Service;
