const express = require("express");
const mongoose = require("mongoose");
const Novel = require("../models/Novel");
const User = require("../models/user");
const { verifyToken, requireRole, requireAnyRole } = require("../middleware/authCheck");

const router = express.Router();

const badWords = ["badword1", "badword2", "damn", "hell", "crap", "shit", "fuck", "ass", "bitch", "bastard"];

function filterBadWords(text) {
  let result = text;
  badWords.forEach(word => {
    const pattern = new RegExp(`\\b${word}\\b`, "gi");
    result = result.replace(pattern, "*".repeat(word.length));
  });
  return result;
}

router.post("/add", verifyToken, requireAnyRole(["author", "admin"]), async (req, res) => {
  try {
    // Block blacklisted authors from creating novels
    if (req.userRole === "author") {
      const me = await User.findById(req.userId).select("isBlacklisted");
      if (me && me.isBlacklisted) {
        return res.status(403).json({ error: "Your author account is blacklisted and cannot add novels." });
      }
    }
    const { title, author, genre, content, cover, isbn, premium, description } = req.body;
    if (!title || !author || !genre || !content) {
      return res.status(400).json({ error: "All fields are required!" });
    }
    const existing = await Novel.findOne({ title: { $regex: `^${title}$`, $options: "i" } });
    if (existing) {
      // Create admin notification for duplicate attempt
      try {
        const Notification = require("../models/Notification");
        const authorUser = await User.findById(req.userId).select("username email");
        await Notification.create({
          type: "duplicate_novel_attempt",
          message: `Duplicate novel attempt: ${title}`,
          meta: {
            title,
            authorId: req.userId,
            authorUsername: authorUser ? authorUser.username : undefined,
            authorEmail: authorUser ? authorUser.email : undefined
          }
        });
      } catch (_) {}
      return res.status(409).json({ error: "A novel with this title already exists." });
    }
    const newNovel = new Novel({ title, author, genre, content, cover, isbn, premium, description });
    try {
      await newNovel.save();
    } catch (e) {
      // Handle unique index collision (normalizedTitle)
      if (e && e.code === 11000) {
        try {
          const Notification = require("../models/Notification");
          const authorUser = await User.findById(req.userId).select("username email");
          await Notification.create({
            type: "duplicate_novel_attempt",
            message: `Duplicate novel attempt: ${title}`,
            meta: {
              title,
              authorId: req.userId,
              authorUsername: authorUser ? authorUser.username : undefined,
              authorEmail: authorUser ? authorUser.email : undefined
            }
          });
        } catch (_) {}
        return res.status(409).json({ error: "A novel with this title already exists." });
      }
      throw e;
    }
    res.status(201).json({ message: "Novel Added Successfully!", novel: newNovel });
  } catch (err) {
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.get("/", async (req, res) => {
  try {
    const { search = "", page = 1, limit = 10, sort = "createdAt", order = "desc" } = req.query;
    const query = {
      $or: [
        { title: { $regex: search, $options: "i" } },
        { author: { $regex: search, $options: "i" } },
        { genre: { $regex: search, $options: "i" } }
      ]
    };
    const sortField = sort;
    const sortOrder = order === "asc" ? 1 : -1;
    const novels = await Novel.find(query)
      .sort({ [sortField]: sortOrder })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await Novel.countDocuments(query);
    res.status(200).json({
      data: novels,
      currentPage: Number(page),
      totalPages: Math.ceil(total / limit),
      totalItems: total
    });
  } catch (err) {
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    let novel;
    if (mongoose.Types.ObjectId.isValid(id)) {
      novel = await Novel.findById(id);
    } else {
      novel = await Novel.findOne({ isbn: id });
    }
    if (!novel) return res.status(404).json({ error: "Novel not found!" });
    res.status(200).json(novel);
  } catch (err) {
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.put("/:id", verifyToken, requireAnyRole(["author", "admin"]), async (req, res) => {
  try {
    // Block blacklisted authors from editing novels
    if (req.userRole === "author") {
      const me = await User.findById(req.userId).select("isBlacklisted");
      if (me && me.isBlacklisted) {
        return res.status(403).json({ error: "Your author account is blacklisted and cannot edit novels." });
      }
    }
    const { title, author, genre, content, premium, description } = req.body;
    const novelId = req.params.id;
    if (!novelId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: "Invalid Novel ID!" });
    }
    let updatedNovel;
    try {
      updatedNovel = await Novel.findByIdAndUpdate(
        novelId,
        { title, author, genre, content, premium, description },
        { new: true, runValidators: true }
      );
    } catch (e) {
      if (e && e.code === 11000) {
        // Notify admin for duplicate on update as well
        try {
          const Notification = require("../models/Notification");
          const authorUser = await User.findById(req.userId).select("username email");
          await Notification.create({
            type: "duplicate_novel_attempt",
            message: `Duplicate novel attempt on update: ${title}`,
            meta: {
              title,
              authorId: req.userId,
              authorUsername: authorUser ? authorUser.username : undefined,
              authorEmail: authorUser ? authorUser.email : undefined
            }
          });
        } catch (_) {}
        return res.status(409).json({ error: "A novel with this title already exists." });
      }
      throw e;
    }
    if (!updatedNovel) return res.status(404).json({ error: "Novel not found" });
    res.status(200).json({ message: "Novel updated successfully!", novel: updatedNovel });
  } catch (err) {
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.delete("/:id", verifyToken, requireAnyRole(["author", "admin"]), async (req, res) => {
  try {
    // Block blacklisted authors from deleting novels
    if (req.userRole === "author") {
      const me = await User.findById(req.userId).select("isBlacklisted");
      if (me && me.isBlacklisted) {
        return res.status(403).json({ error: "Your author account is blacklisted and cannot delete novels." });
      }
    }
    const novelId = req.params.id;
    if (!novelId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: "Invalid Novel ID!" });
    }
    const deletedNovel = await Novel.findByIdAndDelete(novelId);
    if (!deletedNovel) return res.status(404).json({ error: "Novel not found" });
    res.status(200).json({ message: "Novel deleted successfully!" });
  } catch (err) {
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.post("/:id/review", verifyToken, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const novelId = req.params.id;
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Rating must be between 1 and 5." });
    }
    if (comment && comment.trim().length < 3) {
      return res.status(400).json({ message: "Comment too short." });
    }
    const filteredComment = comment ? filterBadWords(comment) : "";
    const novel = await Novel.findById(novelId);
    if (!novel) return res.status(404).json({ message: "Novel not found." });
    const existingIndex = novel.reviews.findIndex(
      (r) => r.userId.toString() === req.userId
    );
    if (existingIndex !== -1) {
      novel.reviews[existingIndex].rating = rating;
      novel.reviews[existingIndex].comment = filteredComment;
    } else {
      novel.reviews.push({
        userId: req.userId,
        username: "Anonymous",
        rating,
        comment: filteredComment
      });
    }
    const total = novel.reviews.reduce((acc, r) => acc + r.rating, 0);
    novel.averageRating = total / novel.reviews.length;
    await novel.save();
    res.status(200).json({ message: "Review submitted!", averageRating: novel.averageRating });
  } catch (err) {
    res.status(500).json({ message: "Internal Server Error" });
  }
});

router.post("/:id/purchase", verifyToken, requireRole("reader"), async (req, res) => {
  const novelId = req.params.id;
  const userId = req.userId;
  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.purchases.includes(novelId)) {
      return res.status(400).json({ message: "You already own this novel" });
    }
    user.purchases.push(novelId);
    await user.save();
    res.status(200).json({ message: "Novel added to your purchases" });
  } catch (err) {
    res.status(500).json({ message: "Failed to purchase novel" });
  }
});

router.post("/import", verifyToken, requireRole("admin"), async (req, res) => {
  try {
    const novels = req.body.data;
    if (!Array.isArray(novels)) return res.status(400).json({ message: "Invalid novels array" });
    const created = await Novel.insertMany(novels, { ordered: false });
    res.status(201).json({ message: "Novels imported", count: created.length });
  } catch (err) {
    res.status(500).json({ message: "Import failed", error: err.message });
  }
});

router.get("/:id/recommend", async (req, res) => {
  try {
    const { id } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 3;
    const target = await Novel.findById(id);
    if (!target) {
      return res.status(404).json({ message: "Target novel not found." });
    }
    const targetGenres = target.genre.split(',').map(g => g.trim().toLowerCase());
    const query = {
      _id: { $ne: target._id },
      $or: targetGenres.map(g => ({ genre: { $regex: new RegExp(`\\b${g}\\b`, 'i') } }))
    };
    const total = await Novel.countDocuments(query);
    const recommendations = await Novel.find(query)
      .sort({ averageRating: -1 })
      .skip((page - 1) * limit)
      .limit(limit);
    res.status(200).json({
      recommendations,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalItems: total
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch recommendations." });
  }
});

module.exports = router;
