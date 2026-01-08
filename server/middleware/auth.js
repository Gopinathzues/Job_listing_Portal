const jwt = require("jsonwebtoken");
const asyncHandler = require("express-async-handler");
const User = require("../models/User.js");

const protect = asyncHandler(async (req, res, next) => {
  console.log("FULL HEADERS:", req.headers);
  console.log("AUTH HEADER:", req.headers.authorization);  // ✅ ADD THIS
  console.log("QUERY TOKEN:", req.query.token);  

  const authHeader = req.headers.authorization || "";
  let token = authHeader.startsWith("Bearer ")
    ? authHeader.split(" ")[1]
    : null;
  console.log("TOKEN EXTRACTED:", token ? `${token.slice(0,20)}...` : "NONE");
  // 2. FALLBACK: Try to get token from Query String (?token=...)
  if (!token && req.query.token) {
    token = req.query.token;
    console.log(" EXTRACTED TOKEN:", token ? "EXISTS" : "MISSING");
  }

  if (!token) {
    return res.status(401).json({ message: "Not authorized, no token" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log(" DECODED USER ID:", decoded.id);
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({ message: "Not authorized, user not found" });
    }

    req.user = user;
    next();
  } catch (err) {
    console.error("Authentication Error:", err.message);
    return res.status(401).json({ message: "Not authorized, token failed" });
  }
});

module.exports = { protect };