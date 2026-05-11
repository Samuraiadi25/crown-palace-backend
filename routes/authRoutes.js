const crypto = require("crypto");
const express = require("express");
const router = express.Router();
const User = require("../models/User");

const PHONE_REGEX = /^[6-9]\d{9}$/;
const PASSWORD_ITERATIONS = 100000;
const PASSWORD_KEY_LENGTH = 64;
const PASSWORD_DIGEST = "sha512";

function normalizePhone(value) {
  const digits = String(value || "").replace(/\D/g, "");
  return digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
}

function isValidPhone(phone) {
  return PHONE_REGEX.test(phone);
}

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const passwordHash = crypto
    .pbkdf2Sync(password, salt, PASSWORD_ITERATIONS, PASSWORD_KEY_LENGTH, PASSWORD_DIGEST)
    .toString("hex");

  return { passwordHash, passwordSalt: salt };
}

function isPasswordMatch(password, user) {
  const { passwordHash } = hashPassword(password, user.passwordSalt);
  return crypto.timingSafeEqual(Buffer.from(passwordHash), Buffer.from(user.passwordHash));
}

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    phone: user.phone
  };
}

router.post("/signup", async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const phone = normalizePhone(req.body.phone);
    const password = String(req.body.password || "");

    if (!name) return res.status(400).json({ success: false, error: "Name is required" });
    if (!isValidPhone(phone)) return res.status(400).json({ success: false, error: "Enter a valid 10-digit Indian mobile number" });
    if (!password) return res.status(400).json({ success: false, error: "Password is required" });

    const existingUser = await User.findOne({ phone });
    if (existingUser) {
      return res.status(409).json({ success: false, error: "A user with this mobile number already exists" });
    }

    const passwordFields = hashPassword(password);
    const user = await User.create({ name, phone, ...passwordFields });

    res.status(201).json({ success: true, user: publicUser(user) });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ success: false, error: "A user with this mobile number already exists" });
    }

    console.log(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const phone = normalizePhone(req.body.phone);
    const password = String(req.body.password || "");

    if (!isValidPhone(phone)) return res.status(400).json({ success: false, error: "Enter a valid 10-digit Indian mobile number" });
    if (!password) return res.status(400).json({ success: false, error: "Password is required" });

    const user = await User.findOne({ phone }).select("+passwordHash +passwordSalt");
    if (!user || !isPasswordMatch(password, user)) {
      return res.status(401).json({ success: false, error: "Invalid mobile number or password" });
    }

    res.json({ success: true, user: publicUser(user) });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
