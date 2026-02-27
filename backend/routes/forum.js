const express = require("express");
const Post = require("../models/Post");
const { verifyToken } = require("../middleware/authCheck");
const User = require("../models/user");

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

router.post("/create", verifyToken, async (req, res) => {
  try {
    // Prevent blacklisted authors from creating forum posts
    if (req.userRole === "author") {
      const me = await User.findById(req.userId).select("isBlacklisted");
      if (me && me.isBlacklisted) {
        return res.status(403).json({ message: "Your author account is blacklisted and cannot create posts." });
      }
    }
    const { title, content } = req.body;
    const username = req.username;
    if (!title || !content) {
      return res.status(400).json({ message: "Title and content required." });
    }
    const newPost = new Post({
      userId: req.userId,
      username,
      title,
      content: filterBadWords(content)
    });
    await newPost.save();
    res.status(201).json({ message: "Post created successfully!", post: newPost });
  } catch (err) {
    res.status(500).json({ message: "Failed to create post." });
  }
});

router.get("/", async (req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 });
    res.status(200).json(posts);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch posts." });
  }
});

router.delete("/:postId", verifyToken, async (req, res) => {
  try {
    const { postId } = req.params;
    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: "Post not found." });
    if (post.userId.toString() !== req.userId && req.userRole !== "admin") {
      return res.status(403).json({ message: "Unauthorized to delete this post." });
    }
    await Post.findByIdAndDelete(postId);
    res.status(200).json({ message: "Post deleted successfully." });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete post." });
  }
});

router.post("/:postId/comment", verifyToken, async (req, res) => {
  try {
    const { postId } = req.params;
    const { content } = req.body;
    const username = req.username;
    if (!content || content.trim().length < 2) {
      return res.status(400).json({ message: "Comment cannot be empty." });
    }
    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: "Post not found." });
    post.comments.push({
      userId: req.userId,
      username,
      content: filterBadWords(content)
    });
    await post.save();
    res.status(200).json({ message: "Comment added!", post });
  } catch (err) {
    res.status(500).json({ message: "Failed to add comment." });
  }
});

router.post("/:postId/comments/:commentId/reply", verifyToken, async (req, res) => {
  try {
    const { postId, commentId } = req.params;
    const { content } = req.body;
    const username = req.username;
    if (!content || content.trim().length < 2) {
      return res.status(400).json({ message: "Reply cannot be empty." });
    }
    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: "Post not found." });
    const comment = post.comments.id(commentId);
    if (!comment) return res.status(404).json({ message: "Comment not found." });
    comment.replies.push({
      userId: req.userId,
      username,
      content: filterBadWords(content)
    });
    await post.save();
    res.status(200).json({ message: "Reply added successfully!", post });
  } catch (err) {
    res.status(500).json({ message: "Failed to reply to comment." });
  }
});

router.delete("/:postId/comments/:commentId", verifyToken, async (req, res) => {
  try {
    const { postId, commentId } = req.params;
    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: "Post not found." });
    const comment = post.comments.id(commentId);
    if (!comment) return res.status(404).json({ message: "Comment not found." });
    if (comment.userId.toString() !== req.userId && req.userRole !== "admin") {
      return res.status(403).json({ message: "Unauthorized to delete this comment." });
    }
    post.comments = post.comments.filter(c => c._id.toString() !== commentId);
    await post.save();
    res.status(200).json({ message: "Comment deleted." });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete comment." });
  }
});

router.delete("/:postId/comments/:commentId/replies/:replyId", verifyToken, async (req, res) => {
  try {
    const { postId, commentId, replyId } = req.params;
    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: "Post not found." });
    const comment = post.comments.id(commentId);
    if (!comment) return res.status(404).json({ message: "Comment not found." });
    const reply = comment.replies.id(replyId);
    if (!reply) return res.status(404).json({ message: "Reply not found." });
    if (reply.userId.toString() !== req.userId && req.userRole !== "admin") {
      return res.status(403).json({ message: "Unauthorized to delete this reply." });
    }
    comment.replies = comment.replies.filter(r => r._id.toString() !== replyId);
    await post.save();
    res.status(200).json({ message: "Reply deleted." });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete reply." });
  }
});

router.post("/:postId/like", verifyToken, async (req, res) => {
  try {
    const { postId } = req.params;
    const username = req.username;
    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: "Post not found." });
    const alreadyLiked = post.likes.includes(username);
    if (alreadyLiked) {
      post.likes = post.likes.filter((user) => user !== username);
    } else {
      post.likes.push(username);
    }
    await post.save();
    res.status(200).json({ message: alreadyLiked ? "Post unliked." : "Post liked.", post });
  } catch (err) {
    res.status(500).json({ message: "Failed to toggle like." });
  }
});

module.exports = router;
