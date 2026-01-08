import axios from "axios";

const API_URL = "/api/jobs";

const getAuthConfig = () => {
  const token = localStorage.getItem("token");
  
  if (!token) {
    console.warn("⚠️ No token found in localStorage");
    return {
      headers: {
        "Content-Type": "application/json",
      },
    };
  }

  return {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  };
};

// ✅ FIXED: Create job (no token param needed)
export const createJob = async (jobData) => {
  try {
    console.log("📤 Sending job data:", jobData);
    const config = getAuthConfig();
    
    const response = await axios.post(API_URL, jobData, config);
    console.log("✅ Job created:", response.data);
    return response.data;
  } catch (error) {
    console.error("❌ Error creating job:", error.response?.data || error.message);
    throw error;
  }
};

// ✅ FIXED: myjobs URL (NO HYPHEN)
export const getMyJobs = async () => {
  try {
    const config = getAuthConfig();
    // ✅ CHANGED: /my-jobs → /myjobs
    const response = await axios.get(`${API_URL}/myjobs`, config);
    console.log("My jobs fetched:", response.data.length);
    return response.data;
  } catch (error) {
    console.error("❌ Error fetching my jobs:", error.response?.data || error.message);
    throw error;
  }
};

export const getJobs = async (filters = {}) => {
  try {
    const params = new URLSearchParams();
    
    if (filters.location) params.append("location", filters.location);
    if (filters.jobType) params.append("jobType", filters.jobType);
    if (filters.minSalary) params.append("minSalary", filters.minSalary);

    const url = params.toString() ? `${API_URL}/all?${params.toString()}` : `${API_URL}/all`;
    console.log("📡 Fetching jobs from:", url);
    
    const response = await axios.get(url, getAuthConfig());
    return response.data;
  } catch (error) {
    console.error("❌ Error fetching jobs:", error.response?.data || error.message);
    throw error;
  }
};

export const updateJob = async (jobId, jobData) => {
  try {
    const config = getAuthConfig();
    const response = await axios.put(`${API_URL}/${jobId}`, jobData, config);
    return response.data;
  } catch (error) {
    console.error("❌ Error updating job:", error.response?.data || error.message);
    throw error;
  }
};

export const deleteJob = async (jobId) => {
  try {
    const config = getAuthConfig();
    const response = await axios.delete(`${API_URL}/${jobId}`, config);
    return response.data;
  } catch (error) {
    console.error("❌ Error deleting job:", error.response?.data || error.message);
    throw error;
  }
};

export default {
  getJobs,
  getMyJobs,
  createJob,
  updateJob,
  deleteJob,
};
