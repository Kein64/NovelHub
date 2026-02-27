const express = require("express");
const NovelUsage = require("../models/NovelUsage");
const Novel = require("../models/Novel");
const User = require("../models/user");
const { verifyToken, requireRole } = require("../middleware/authCheck");
const PDFDocument = require('pdfkit');

const router = express.Router();

router.post("/track", verifyToken, async (req, res) => {
  try {
    const { novelId, action, duration = 0 } = req.body;
    const userId = req.userId;
    
    const novel = await Novel.findById(novelId);
    if (!novel) {
      return res.status(404).json({ error: "Novel not found" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const usage = new NovelUsage({
      novelId,
      novelTitle: novel.title,
      userId,
      username: user.username,
      action,
      duration,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    await usage.save();
    res.status(201).json({ message: "Usage tracked successfully" });
  } catch (err) {
    console.error("Usage tracking error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.get("/stats", verifyToken, requireRole("admin"), async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    let dateFilter = {};
    if (startDate && endDate) {
      const startDateTime = new Date(startDate + 'T00:00:00');
      const endDateTime = new Date(endDate + 'T23:59:59.999');
      
      const indiaOffset = 5.5 * 60 * 60 * 1000;
      startDateTime.setTime(startDateTime.getTime() - indiaOffset);
      endDateTime.setTime(endDateTime.getTime() - indiaOffset);
      
      dateFilter = {
        timestamp: {
          $gte: startDateTime,
          $lte: endDateTime
        }
      };
    }

    const totalUsage = await NovelUsage.countDocuments(dateFilter);
    
    const usageByAction = await NovelUsage.aggregate([
      { $match: dateFilter },
      { $group: { _id: "$action", count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    const topNovels = await NovelUsage.aggregate([
      { $match: dateFilter },
      { $group: { 
        _id: "$novelId", 
        title: { $first: "$novelTitle" },
        totalUsage: { $sum: 1 },
        views: { $sum: { $cond: [{ $eq: ["$action", "view"] }, 1, 0] } },
        reads: { $sum: { $cond: [{ $eq: ["$action", "read"] }, 1, 0] } },
        purchases: { $sum: { $cond: [{ $eq: ["$action", "purchase"] }, 1, 0] } }
      }},
      { $sort: { totalUsage: -1 } },
      { $limit: 10 }
    ]);

    const topUsers = await NovelUsage.aggregate([
      { $match: dateFilter },
      { $group: { 
        _id: "$userId", 
        username: { $first: "$username" },
        totalUsage: { $sum: 1 },
        totalDuration: { $sum: "$duration" }
      }},
      { $sort: { totalUsage: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      totalUsage,
      usageByAction,
      topNovels,
      topUsers
    });
  } catch (err) {
    console.error("Usage stats error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.get("/report", verifyToken, requireRole("admin"), async (req, res) => {
  try {
    const { startDate, endDate, format = 'json' } = req.query;
    
    if (!startDate || !endDate) {
      return res.status(400).json({ error: "Start date and end date are required" });
    }

    const startDateTime = new Date(startDate + 'T00:00:00');
    const endDateTime = new Date(endDate + 'T23:59:59.999');
    
    const indiaOffset = 5.5 * 60 * 60 * 1000;
    startDateTime.setTime(startDateTime.getTime() - indiaOffset);
    endDateTime.setTime(endDateTime.getTime() - indiaOffset);
    
    const dateFilter = {
      timestamp: {
        $gte: startDateTime,
        $lte: endDateTime
      }
    };

    const usageData = await NovelUsage.find(dateFilter)
      .populate('novelId', 'title author genre premium')
      .populate('userId', 'username email role')
      .sort({ timestamp: -1 });

    const novelUsage = await NovelUsage.aggregate([
      { $match: dateFilter },
      { $group: {
        _id: "$novelId",
        title: { $first: "$novelTitle" },
        totalViews: { $sum: { $cond: [{ $eq: ["$action", "view"] }, 1, 0] } },
        totalReads: { $sum: { $cond: [{ $eq: ["$action", "read"] }, 1, 0] } },
        totalPurchases: { $sum: { $cond: [{ $eq: ["$action", "purchase"] }, 1, 0] } },
        totalBookmarks: { $sum: { $cond: [{ $eq: ["$action", "bookmark"] }, 1, 0] } },
        totalReviews: { $sum: { $cond: [{ $eq: ["$action", "review"] }, 1, 0] } },
        totalDuration: { $sum: "$duration" },
        uniqueUsers: { $addToSet: "$userId" }
      }},
      { $addFields: { uniqueUserCount: { $size: "$uniqueUsers" } } },
      { $sort: { totalViews: -1 } }
    ]);

    if (format === 'pdf') {
      const doc = new PDFDocument();
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=novel-usage-report-${startDate}-to-${endDate}.pdf`);
      
      doc.pipe(res);
      
      doc.fontSize(20).text('NovelHub Usage Report', { align: 'center' });
      doc.moveDown();
      doc.fontSize(12).text(`Period: ${new Date(startDate).toLocaleDateString()} - ${new Date(endDate).toLocaleDateString()}`);
      doc.moveDown();
      
      doc.fontSize(16).text('Summary');
      doc.fontSize(12).text(`Total Usage Events: ${usageData.length}`);
      doc.text(`Novels Tracked: ${novelUsage.length}`);
      doc.moveDown();
      
      doc.fontSize(16).text('Novel Usage Breakdown');
      doc.moveDown();
      
      novelUsage.forEach((novel, index) => {
        doc.fontSize(12).text(`${index + 1}. ${novel.title}`);
        doc.fontSize(10).text(`   Views: ${novel.totalViews} | Reads: ${novel.totalReads} | Purchases: ${novel.totalPurchases}`);
        doc.text(`   Unique Users: ${novel.uniqueUserCount} | Total Duration: ${Math.round(novel.totalDuration / 60)} minutes`);
        doc.moveDown(0.5);
      });
      
      doc.end();
    } else {
      res.json({
        period: { startDate, endDate },
        summary: {
          totalEvents: usageData.length,
          novelsTracked: novelUsage.length
        },
        detailedUsage: usageData,
        novelUsage
      });
    }
  } catch (err) {
    console.error("Usage report error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

module.exports = router; 