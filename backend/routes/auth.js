const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user");
const { verifyToken, requireRole } = require("../middleware/authCheck");

const router = express.Router();

router.post("/signup", async (req, res) => {
  const { username, email, password, role } = req.body;
  try {
    if (!username || !email || !password) {
      return res.status(400).json({ message: "All fields are required!" });
    }
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists!" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
      username,
      email,
      password: hashedPassword,
      role: role || "reader"
    });
    await newUser.save();
    res.status(201).json({ message: "User Registered Successfully!" });
  } catch (err) {
    res.status(500).json({ message: "Internal Server Error" });
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required!" });
    }
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "User not found!" });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials!" });
    }
    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
        username: user.username
      },
      process.env.JWT_SECRET || "secretKey",
      { expiresIn: "1h" }
    );
    res.json({
      message: "Login successful!",
      token,
      user: {
        _id: user._id,
        username: user.username,
        role: user.role,
        email: user.email,
        isBlacklisted: user.isBlacklisted,
        blacklistReason: user.blacklistReason
      }
    });
  } catch (err) {
    res.status(500).json({ message: "Internal Server Error" });
  }
});

router.get("/users", verifyToken, requireRole("admin"), async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.status(200).json({
      message: "Users fetched successfully",
      users
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch users." });
  }
});

router.delete("/users/:id", verifyToken, requireRole("admin"), async (req, res) => {
  try {
    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "User not found." });
    res.status(200).json({ message: "User deleted successfully." });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete user." });
  }
});

// Toggle blacklist status for a user (admin only)
router.patch("/users/:id/blacklist", verifyToken, requireRole("admin"), async (req, res) => {
  try {
    const { isBlacklisted = true, reason = "" } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isBlacklisted: Boolean(isBlacklisted), blacklistReason: reason },
      { new: true }
    ).select("-password");
    if (!user) return res.status(404).json({ message: "User not found." });
    res.status(200).json({
      message: isBlacklisted ? "User blacklisted." : "User removed from blacklist.",
      user
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to update blacklist status." });
  }
});

router.get("/me", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .select("-password")
      .populate("purchases");
    if (!user) return res.status(404).json({ message: "User not found." });
    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch user data." });
  }
});

router.post("/import", verifyToken, requireRole("admin"), async (req, res) => {
  try {
    const users = req.body.data;
    if (!Array.isArray(users)) return res.status(400).json({ message: "Invalid users array" });
    const created = await User.insertMany(users, { ordered: false });
    res.status(201).json({ message: "Users imported", count: created.length });
  } catch (err) {
    res.status(500).json({ message: "Import failed", error: err.message });
  }
});

module.exports = router;
