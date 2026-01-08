// server/models/ApplicationModel.js
const mongoose = require('mongoose');

const applicationSchema = mongoose.Schema({
  job: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Job', 
    required: true 
  },
  applicant: { // Matches your Compass screenshot 'applicant' field
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  status: { 
    type: String, 
    default: 'pending' 
  },
  coverLetter: { // Seen in your screenshot
    type: String,
    default: 'N/A'
  }
}, { timestamps: true });

module.exports = mongoose.model('Application', applicationSchema);