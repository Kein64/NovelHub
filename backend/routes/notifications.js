const express = require("express");
const Notification = require("../models/Notification");
const { verifyToken, requireRole } = require("../middleware/authCheck");

const router = express.Router();

// List notifications (admin only)
router.get("/", verifyToken, requireRole("admin"), async (req, res) => {
  try {
    const { onlyUnread } = req.query;
    const query = onlyUnread ? { isRead: false } : {};
    const notifications = await Notification.find(query).sort({ createdAt: -1 });
    res.status(200).json({ notifications });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch notifications." });
  }
});

// Mark notification as read
router.patch("/:id/read", verifyToken, requireRole("admin"), async (req, res) => {
  try {
    const notif = await Notification.findByIdAndUpdate(req.params.id, { isRead: true }, { new: true });
    if (!notif) return res.status(404).json({ message: "Notification not found." });
    res.status(200).json({ message: "Notification marked as read.", notification: notif });
  } catch (err) {
    res.status(500).json({ message: "Failed to mark as read." });
  }
});

// Clear all notifications
router.delete("/", verifyToken, requireRole("admin"), async (req, res) => {
  try {
    await Notification.deleteMany({});
    res.status(200).json({ message: "All notifications cleared." });
  } catch (err) {
    res.status(500).json({ message: "Failed to clear notifications." });
  }
});

module.exports = router;


