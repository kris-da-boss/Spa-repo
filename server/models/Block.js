import mongoose from "mongoose";

// A stretch of time the owner has blocked off (a break, a meeting, a private
// appointment...). While it exists, no customer can book into it.
const blockSchema = new mongoose.Schema(
  {
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    startMinutes: { type: Number, required: true, min: 0, max: 1439 },
    endMinutes: { type: Number, required: true, min: 1, max: 1440 },
    reason: { type: String, trim: true, maxlength: 80, default: "" },
    therapist: { type: String, default: "main" },

    // The 15-minute cells it occupies (same system as appointments), so the
    // availability check treats a block just like a booking.
    cells: { type: [String], default: [] },
  },
  { timestamps: true }
);

blockSchema.index({ date: 1, startMinutes: 1 });

export default mongoose.model("Block", blockSchema);
