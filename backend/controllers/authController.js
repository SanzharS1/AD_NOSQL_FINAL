const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

function signToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

async function register(req, res, next) {
  try {
    const { fullName, email, password, role } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({ message: "Missing fields" });
    }

    // ✅ NEW: minimal validation (no structure changes)
    const nameTrim = String(fullName).trim();
    if (nameTrim.length < 2) {
      return res.status(400).json({ message: "fullName must be at least 2 characters" });
    }

    const emailNorm = String(email).trim().toLowerCase();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNorm);
    if (!emailOk) {
      return res.status(400).json({ message: "email must be a valid email address" });
    }

    const passStr = String(password);
    if (passStr.length < 6) {
      return res.status(400).json({ message: "password must be at least 6 characters" });
    }

    const exists = await User.findOne({ email: emailNorm });
    if (exists) return res.status(409).json({ message: "Email already used" });

    const passwordHash = await bcrypt.hash(passStr, 10);

    const user = await User.create({
      fullName: nameTrim,
      email: emailNorm,
      passwordHash,
      role: role === "admin" ? "admin" : "user", // for demo, can limit in production
    });

    res.status(201).json({
      token: signToken(user._id),
      user: { id: user._id, fullName: user.fullName, email: user.email, role: user.role },
    });
  } catch (e) {
    next(e);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: (email || "").toLowerCase() });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    res.json({
      token: signToken(user._id),
      user: { id: user._id, fullName: user.fullName, email: user.email, role: user.role },
    });
  } catch (e) {
    next(e);
  }
}

async function me(req, res) {
  res.json({ user: req.user });
}

module.exports = { register, login, me };
