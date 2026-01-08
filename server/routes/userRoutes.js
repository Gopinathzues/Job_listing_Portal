// server/routes/userRoutes.js
const express = require("express");
const router = express.Router();

const {
  getProfile,
  updateProfile,
  downloadResume,
} = require("../controllers/userController");

const { protect } = require("../middleware/auth");
const uploadProfileFiles = require("../middleware/uploadMiddleware");

// PROFILE ROUTES (Protected)
router
  .route("/profile")
  .get(protect, getProfile)
  .put(protect, uploadProfileFiles, updateProfile);

// APPLICATION/RESUME DOWNLOAD ROUTE
router.get("/downloadResume/:applicationId", protect, downloadResume);

module.exports = router;
