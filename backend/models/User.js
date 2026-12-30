const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [254, "Email cannot exceed 254 characters"]
    },
    passwordHash: {
      type: String,
      required: [true, "Password is required"],
      select: false
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
