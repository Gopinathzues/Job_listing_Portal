const express = require("express");
const router = express.Router();
const {
  applyToJob,
  getSeekerApplications,
  getEmployerApplications,
  updateApplicationStatus,
  withdrawApplication,
} = require("../controllers/applicationController");

const { protect } = require("../middleware/auth");

// --- Seeker Routes ---
// Matches: POST /api/applications/ (To apply for a job)
router.post("/", protect, applyToJob);

// Matches: GET /api/applications/ (To show the Seeker's own applications)
router.get("/", protect, getSeekerApplications);

// Matches: DELETE /api/applications/:applicationId (To withdraw)
router.delete("/:applicationId", protect, withdrawApplication);


// --- Employer Routes ---
// Matches: GET /api/applications/employer (To show apps for jobs owned by employer)
// This fixes the 404 error seen in your console
router.get("/employer", protect, getEmployerApplications);

// Change :id to :applicationId to match your controller
router.put('/:applicationId', protect, updateApplicationStatus);

module.exports = router;