const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Job = require('./models/Job.js');

dotenv.config();

const sampleJobs = [
  {
    employer: "6945f0f151bb38172abe4f86", // Verified from your Compass screenshot
    title: "Frontend Developer",
    description: "Expert in React and Tailwind CSS.",
    location: "Remote",
    type: "Full-time", // Change from 'jobType' to 'type'
    salary: "85,000",
  },
  {
    employer: "6945f0f151bb38172abe4f86", 
    title: "Node.js Backend Engineer",
    description: "Build scalable APIs and manage MongoDB.",
    location: "Bangalore",
    type: "Full-time", // Change from 'jobType' to 'type'
    salary: "95,000",
  }
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB...");
    
    await Job.deleteMany({}); 
    await Job.insertMany(sampleJobs);
    
    console.log("✅ Database Seeded Successfully!");
    process.exit();
  } catch (error) {
    console.error("❌ Seeding failed:", error.message);
    process.exit(1);
  }
};

seedDB();