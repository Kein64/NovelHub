require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;

if (!process.env.JWT_SECRET) {
  console.warn("Warning: JWT_SECRET not set, using default secret");
}

app.use(express.static(path.join(__dirname, "../frontend/novelhub-react/build")));
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.error("MongoDB Connection Error:", err));

const authRoutes = require("./routes/auth");
const novelRoutes = require("./routes/novels");
const userRoutes = require("./routes/user");
const forumRoutes = require("./routes/forum");
const usageRoutes = require("./routes/usage");
const notificationRoutes = require("./routes/notifications");

app.use("/api/forum", forumRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/novels", novelRoutes);
app.use("/api/user", userRoutes);
app.use("/api/usage", usageRoutes);
app.use("/api/notifications", notificationRoutes);

app.use("/books", express.static(path.join(__dirname, "../frontend/novelhub-react/public/books")));

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/novelhub-react/build/index.html"));
});

app.listen(PORT, () => {
  console.log(`Express server running at http://localhost:${PORT}`);
});
