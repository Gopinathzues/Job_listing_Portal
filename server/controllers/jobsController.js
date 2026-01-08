const Job = require("../models/Job.js");

// Get all jobs for the logged-in user (EMPLOYER'S OWN JOBS)
const getMyJobs = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    console.log("🔍 Fetching jobs for employer:", userId);
    
    const jobs = await Job.find({ employer: userId })
      .populate("employer", "name logoPath")
      .sort("-createdAt");
    
    console.log("✅ Found", jobs.length, "jobs");
    return res.json(jobs);
  } catch (error) {
    console.error("💥 getMyJobs ERROR:", error);
    return res.status(500).json({ message: "Failed to fetch jobs" });
  }
};

// Jobs for seeker with filters
const getAllJobsForSeeker = async (req, res) => {
  try {
    const { location, jobType, minSalary } = req.query;
    let filter = {};

    // ✅ DEFENSIVE CHECK: Ensure we don't query for the string "undefined"
    if (location && location !== "undefined" && location.trim() !== "") {
      filter.location = { $regex: location, $options: "i" };
    }

    // ✅ FIXED: Changed filter.type to filter.jobType to match schema
    if (jobType && jobType !== "undefined" && jobType !== "All Types") {
      filter.jobType = jobType;
    }

    if (minSalary && minSalary !== "undefined" && !isNaN(parseInt(minSalary))) {
      filter.salary = { $gte: parseInt(minSalary) };
    }

    // ✅ FIXED: Added .populate() to fetch employer data including logo
    const jobs = await Job.find(filter)
      .populate("employer", "name logoPath")
      .sort({ createdAt: -1 });
    
    res.status(200).json(jobs);
  } catch (error) {
    console.error("Error fetching jobs for seeker:", error);
    res.status(400).json({ message: "Invalid query parameters" });
  }
};

// Create a new job
const createJob = async (req, res) => {
  try {
    const { position, company, location, salary, jobType, description, requirements } = req.body;

    // ✅ Validation
    if (!position || !company || !location || !salary || !jobType || !description) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // ✅ FIXED: Pure data object (NO schema definitions)
    const jobData = {
      position: position,                    // ✅ String value
      company: company,                      // ✅ String value  
      location: location,
      salary: Number(salary),
      jobType: jobType,
      description: description,
      requirements: requirements || [],
      employer: req.user._id || req.user.id  // ✅ ObjectId
    };

    const job = await Job.create(jobData);     // ✅ Works!
    return res.status(201).json(job);
  } catch (error) {
    console.error("Create job error:", error); // ✅ Add logging
    return res.status(400).json({ message: error.message });
  }
};

// Get single job
const getJob = async (req, res) => {
  try {
    // ✅ ADDED: Populate employer data for single job view
    const job = await Job.findById(req.params.id)
      .populate("employer", "name logoPath");
    
    if (!job) return res.status(404).json({ message: "Job not found" });
    return res.json(job);
  } catch (error) {
    return res.status(400).json({ message: "Failed to fetch job" });
  }
};

// Update job
const updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    const userId = req.user._id || req.user.id;
    
    if (!job) return res.status(404).json({ message: "Job not found" });
    
    if (job.employer.toString() !== userId.toString()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    // ✅ FIXED: Added populate to return updated job with employer data
    const updatedJob = await Job.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    }).populate("employer", "name logoPath");
    
    return res.json(updatedJob);
  } catch (error) {
    return res.status(400).json({ message: "Failed to update job" });
  }
};

// Delete job
const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    const userId = req.user._id || req.user.id;
    
    if (!job) return res.status(404).json({ message: "Job not found" });
    
    if (job.employer.toString() !== userId.toString()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    await job.deleteOne();
    return res.json({ message: "Job deleted successfully" });
  } catch (error) {
    return res.status(400).json({ message: "Failed to delete job" });
  }
};

module.exports = {
  getMyJobs,
  createJob,
  getJob,
  updateJob,
  deleteJob,
  getAllJobsForSeeker,
};