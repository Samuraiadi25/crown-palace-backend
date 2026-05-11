const mongoose = require("mongoose");

const PHONE_REGEX = /^[6-9]\d{9}$/;

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: PHONE_REGEX
    },
    passwordHash: {
      type: String,
      required: true,
      select: false
    },
    passwordSalt: {
      type: String,
      required: true,
      select: false
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
