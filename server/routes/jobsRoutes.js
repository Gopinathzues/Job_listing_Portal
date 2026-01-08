const express = require('express');
const router = express.Router();
const { 
  getMyJobs,        
  createJob,
  getJob,
  updateJob,
  deleteJob,
  getAllJobsForSeeker
} = require('../controllers/jobsController');
const { protect } = require('../middleware/auth');

// ✅ FIXED: Seeker jobs
router.get('/all', protect, getAllJobsForSeeker);

// ✅ FIXED: Employer jobs - MATCHES jobService
router.get('/myjobs', protect, getMyJobs);  // ← NO HYPHEN

// ✅ FIXED: Create job
router.post('/', protect, createJob);

// ✅ FIXED: Single job routes (ONE route definition)
router.route('/:id')
  .get(getJob)
  .put(protect, updateJob)
  .delete(protect, deleteJob);

module.exports = router;
