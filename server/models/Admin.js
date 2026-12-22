import mongoose from "mongoose";

// The spa owner's login. There is no public sign-up: the first admin is
// created from environment variables when the server starts (see seedAdmin.js).
const adminSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 120,
    },

    // Only a bcrypt HASH of the password is stored, never the password itself.
    // `select: false` means queries leave it out unless we ask for it on purpose.
    passwordHash: { type: String, required: true, select: false },

    name: { type: String, trim: true, maxlength: 80, default: "Owner" },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model("Admin", adminSchema);
