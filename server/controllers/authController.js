const User = require("../models/User");
const jwt = require("jsonwebtoken");

// Register a new user
const registerUser = async (req, res) => {
    try {
        const { email, password, role, name, location } = req.body;

        if (!email || !password || !role) {
            return res
                .status(400)
                .json({ message: "Email, password, and role are required" });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "Email already exists" });
        }

        const user = await User.create({
            email,
            password,
            role,
            name,
            location: location || '',
        });

        const secret = process.env.JWT_SECRET;
        if (!secret) {
            console.error("JWT_SECRET is not defined in environment variables");
            return res.status(500).json({ message: "Server configuration error" });
        }

        const token = jwt.sign({ id: user._id, role: user.role }, secret, {
            expiresIn: "1d",
        });

        return res.status(201).json({
            message: "User registered successfully",
            token,
            user: { id: user._id, email: user.email, role: user.role, name: user.name },
        });

    } catch (error) {
        // Mongoose validation errors will land here
        console.error("Error registering user:", error);
        return res.status(500).json({ message: "Registration failed" });
    }
};

// Login an existing user
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res
                .status(400)
                .json({ message: "Email and password are required" });
        }

        const user = await User.findOne({ email });
        if (!user) {
            // Use generic message for security
            return res.status(401).json({ message: "Invalid credentials" }); 
        }

        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const secret = process.env.JWT_SECRET;
        if (!secret) {
            console.error("JWT_SECRET is not defined in environment variables");
            return res.status(500).json({ message: "Server configuration error" });
        }

        const token = jwt.sign({ id: user._id, role: user.role }, secret, {
            expiresIn: "1d",
        });

        return res.json({
            message: "Login successful",
            token,
            user: { id: user._id, email: user.email, role: user.role, name: user.name },
        });

    } catch (error) {
        console.error("Error logging in:", error);
        return res.status(500).json({ message: "Login failed" });
    }
};

module.exports = { registerUser, loginUser };