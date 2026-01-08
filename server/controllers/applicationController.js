const asyncHandler = require("express-async-handler");
const Application = require("../models/ApplicationModel");
const Job = require("../models/Job");
const User = require("../models/User");

// @desc    Apply for a job
// @route   POST /api/applications/:jobId
// server/controllers/applicationController.js
const applyToJob = asyncHandler(async (req, res) => {
  // Extract jobId safely
  const jobId = req.body.jobId?.jobId || req.body.jobId;
  const userId = req.user._id || req.user.id;

  if (!jobId) {
    res.status(400);
    throw new Error("Job ID is required.");
  }

  // Check if already applied
  const alreadyApplied = await Application.findOne({ job: jobId, applicant: userId });
  if (alreadyApplied) {
    res.status(400);
    throw new Error("You have already applied for this job.");
  }

  // CREATE: Use the field names from your schema
  const application = await Application.create({
    job: jobId,
    applicant: userId,
    status: 'pending',
    coverLetter: 'N/A' 
  });

  res.status(201).json({
    message: "Application submitted successfully!",
    application,
  });
});

const getApplicationsForSeeker = asyncHandler(async (req, res) => {
  const role = req.user.role.toLowerCase();

  // ✅ Allow both variants to prevent 403 errors
  if (role !== "seeker" && role !== "jobseeker") {
    res.status(403);
    throw new Error("Only job seekers can view their applications.");
  }

  const applications = await Application.find({ applicant: req.user._id })
    .populate("job", "title company"); 

  res.status(200).json(applications);
});

const getSeekerApplications = asyncHandler(async (req, res) => {
  // Use 'applicant' to match your MongoDB Compass screenshot
  const applications = await Application.find({ applicant: req.user._id })
    .populate("job", "title position company");

  res.status(200).json(applications);
});



// @desc    Withdraw/Delete an application
// @route   DELETE /api/applications/:applicationId
// @access  Private (Job Seeker only)
const withdrawApplication = asyncHandler(async (req, res) => {
  if (req.user.role.toLowerCase() !== "seeker") {
    res.status(403);
    throw new Error("Only job seekers can apply for jobs.");
  }

  const application = await Application.findById(req.params.applicationId);

  if (!application) {
    res.status(404);
    throw new Error("Application not found.");
  }

  if (application.applicant.toString() !== req.user.id) {
    res.status(401);
    throw new Error("Not authorized to withdraw this application.");
  }

  await application.deleteOne();

  res.status(200).json({ message: "Application withdrawn successfully!" });
});

const getApplicationsForEmployer = asyncHandler(async (req, res) => {
  if (req.user.role.toLowerCase() !== "employer") {
    res.status(403);
    throw new Error("Only employers can view job applications.");
  }
  
  // Jobs posted by this employer; adjust field if your Job model uses createdBy instead of user
  const employerJobs = await Job.find({ user: req.user.id }).select("_id");
  const jobIds = employerJobs.map((job) => job._id);
  
  if (jobIds.length === 0) {
    return res.status(200).json([]);
  }
  
  const applications = await Application.find({ job: { $in: jobIds } })
  .populate({
    path: "job",
    select: "position company jobType",
  })
  .populate({
    path: "applicant",
    select: "email role",
  })
  .sort({ createdAt: -1 });
  
  res.status(200).json(applications);
});

// @desc    Get all apps for jobs owned by this Employer
const getEmployerApplications = asyncHandler(async (req, res) => {
  // 1. Find jobs owned by the logged-in employer
  // Ensure 'employer' matches the field in your JobModel.js
  const jobs = await Job.find({ employer: req.user._id }); 
  const jobIds = jobs.map((job) => job._id);
  
  if (jobIds.length === 0) {
    return res.status(200).json([]);
  }

  // 2. Fetch applications with full population for the UI
  const applications = await Application.find({ employer: { $in: jobIds } })
    .populate({
      path: 'job',
      select: 'position company jobType' // Added fields to fix "POSITION DELETED"
    })
    .populate({
      path: 'applicant', // Matches 'kira' in your database
      select: 'name email location resumePath' // Added location and resumePath
    })
    .sort({ createdAt: -1 });

  res.status(200).json(applications);
});

// @desc    Update application status
// @route   PUT /api/applications/:applicationId
const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  
  // Find the application by ID from the URL params
  const application = await Application.findById(req.params.applicationId);

  if (!application) {
    res.status(404);
    throw new Error('Application not found');
  }

  // Update status and save
  application.status = status;
  const updatedApplication = await application.save();

  res.status(200).json({ 
    message: 'Status updated successfully', 
    application: updatedApplication 
  });
});


module.exports = {
  getApplicationsForSeeker,
  getSeekerApplications,
  getEmployerApplications,
  updateApplicationStatus,
  applyToJob,
  withdrawApplication,
};
