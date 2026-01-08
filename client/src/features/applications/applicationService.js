import axios from 'axios';

// Base URL without the trailing slash for cleaner concatenation
const API_URL = "http://localhost:5000/api/applications";

const applyToJob = async (applicationData, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  // MUST be axios.post
  const response = await axios.post(API_URL, applicationData, config);
  return response.data;
};

// 1. Get seeker applications
const getSeekerApplications = async (token) => {
    const config = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };
    
    // Results in: http://localhost:5000/api/applications/me
    const response = await axios.get(`${API_URL}/me`, config);
    return response.data;
};

// 2. Apply to job

// 3. Employer gets applications for their jobs
const getEmployerApplications = async (token) => {
    const config = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };
    
    // Results in: http://localhost:5000/api/applications/employer
    const response = await axios.get(`${API_URL}/employer`, config);
    return response.data;
};

// 4. Employer updates application status
const updateApplicationStatus = async (applicationId, status, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  // Results in: http://localhost:5000/api/applications/[id]/status
  // Note: Added /status to match your router.put("/:applicationId/status", ...)
  const response = await axios.put(
    `${API_URL}/${applicationId}/status`,
    { status },
    config
  );

  return response.data;
};

const applicationService = {
    applyToJob,
    getSeekerApplications,
    getEmployerApplications,
    updateApplicationStatus,
};

export default applicationService;