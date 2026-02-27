const express = require("express");
const User = require("../models/user");
const Novel = require("../models/Novel");
const { verifyToken } = require("../middleware/authCheck");

const router = express.Router();

router.post("/bookmarks/:novelId", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user.bookmarks.includes(req.params.novelId)) {
      user.bookmarks.push(req.params.novelId);
      await user.save();
    }
    res.status(200).json({ message: "Bookmarked!" });
  } catch (err) {
    res.status(500).json({ error: "Error bookmarking novel." });
  }
});

router.delete("/bookmarks/:novelId", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    user.bookmarks = user.bookmarks.filter(
      id => id.toString() !== req.params.novelId
    );
    await user.save();
    res.status(200).json({ message: "Bookmark removed." });
  } catch (err) {
    res.status(500).json({ error: "Error removing bookmark." });
  }
});

router.get("/bookmarks", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId).populate("bookmarks");
    res.status(200).json(user.bookmarks);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch bookmarks." });
  }
});

router.post("/recent/:novelId", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const novelId = req.params.novelId;
    user.recentlyViewed = user.recentlyViewed.filter(
      id => id.toString() !== novelId
    );
    user.recentlyViewed.unshift(novelId);
    if (user.recentlyViewed.length > 10)
      user.recentlyViewed = user.recentlyViewed.slice(0, 10);
    await user.save();
    res.status(200).json({ message: "Logged as recently viewed." });
  } catch (err) {
    res.status(500).json({ error: "Error adding to recently viewed." });
  }
});

router.get("/recent", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId).populate("recentlyViewed");
    res.status(200).json(user.recentlyViewed);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch recent views." });
  }
});

router.post("/purchases/:novelId", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }
    const novelId = req.params.novelId;
    if (!user.purchases) user.purchases = [];
    if (!user.purchases.includes(novelId)) {
      user.purchases.push(novelId);
      await user.save();
    }
    res.status(200).json({ message: "Purchased successfully." });
  } catch (err) {
    res.status(500).json({ error: "Error purchasing novel." });
  }
});

router.get("/purchases", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId).populate("purchases");
    res.status(200).json(user.purchases);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch purchased novels." });
  }
});

module.exports = router;
