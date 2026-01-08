// Top of the file
const jwt = require('jsonwebtoken');
const path = require('path');
const fs = require('fs');
const User = require('../models/User'); 
const Application = require('../models/ApplicationModel');
const asyncHandler = require("express-async-handler");
const bcrypt = require("bcryptjs");

// --- ADD THIS FUNCTION HERE ---
// Generate JWT Token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};
const getProfile = (req, res) => {
    // The req.user object is already populated by your 'auth' middleware
    res.status(200).json({
        id: req.user.id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        location: req.user.location,
        resumePath: req.user.resumePath || null,
        logoPath: req.user.logoPath || null,
    });
};

// @desc    Update user profile and optionally upload files
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  // 1. Update Basic Info
  user.name = req.body.name || user.name;
  user.email = req.body.email || user.email;
  user.location = req.body.location || user.location;

  // 2. Handle Password Update (if provided)
  if (req.body.password) {
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(req.body.password, salt);
  }

  // 3. Handle File Uploads (from Multer req.files)
  if (req.files) {
    if (req.files.resume) {
      user.resumePath = req.files.resume[0].path;
    }
    if (req.files.logo) {
      user.logoPath = req.files.logo[0].path;
    }
  }

  const updatedUser = await user.save();

  res.status(200).json({
    _id: updatedUser._id,
    name: updatedUser.name,
    email: updatedUser.email,
    location: updatedUser.location,
    role: updatedUser.role,
    resumePath: updatedUser.resumePath,
    logoPath: updatedUser.logoPath,
    message: "Profile updated successfully!",
  });
});

// @desc    Download the resume file for a given application ID
const downloadResume = async (req, res) => {
    try {
        const { applicationId } = req.params;
        const application = await Application.findById(applicationId)
            .populate({ path: 'applicant', select: 'name resumePath' });

        if (!application) {
            return res.status(404).json({ message: "Application not found" });
        }

        const seeker = application.applicant;

        // Check if the path is null in the database
        if (!seeker || seeker.resumePath === null) {
            return res.status(404).json({ 
                message: `Resume path is null in database for user: ${seeker?.name}` 
            });
        }

        const filePath = path.resolve(seeker.resumePath);

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ message: "File does not exist on server disk" });
        }

        res.download(filePath);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

module.exports = {
    getProfile,
    updateProfile,
    downloadResume,
};