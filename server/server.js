// server/server.js

require(`dotenv`).config();
const express = require("express");
const path = require('path');
const mongoose = require("mongoose");
const cors = require("cors");
const userRoutes = require("./routes/userRoutes");
const authRoutes = require("./routes/authRoutes");
const jobsRoutes = require("./routes/jobsRoutes");
const applicationRoutes = require("./routes/applicationRoutes");

// 1. CREATE 'app' FIRST
const app = express();

// 2. MIDDLEWARE
app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:3000"],  // Vite + CRA ports
  credentials: true,
  allowedHeaders: ["Content-Type", "Authorization"],
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"]
}));
app.use(express.json());

// Health/status endpoint
app.get("/api/status", (req, res) => {
  res.json({ message: "Server is running" });
});

// 3. ROUTES
app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobsRoutes);
app.use("/api/applications", applicationRoutes);
// This tells Express where to find the physical files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

if (app._router) {
  console.log("Available Routes:", app._router.stack.filter(r => r.route).map(r => r.route.path));
}

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

async function startServer() {
  if (!MONGO_URI) {
    console.error("MONGO_URI is not defined in environment variables");
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB");

    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  } catch (err) {
    console.error("Error connecting to MongoDB:", err);
    process.exit(1);
  }
}

startServer();
