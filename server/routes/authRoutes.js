const express = require("express");

// Import the controller functions that handle the business logic
const { registerUser, loginUser } = require("../controllers/authController");

// Create an Express router instance
const router = express.Router();

// Public route for user registration
// POST /api/auth/register
router.post("/register", registerUser);

// Public route for user login
// POST /api/auth/login
router.post("/login", loginUser);

// Export the router instance so it can be used by server.js
module.exports = router;