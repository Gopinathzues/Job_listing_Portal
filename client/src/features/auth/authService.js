import axios from "axios";

const API_URL = "http://localhost:5000/api/auth/";

// Update User Profile
const updateProfile = async (profileData, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
      // Use 'multipart/form-data' if sending a Resume file
      "Content-Type": profileData instanceof FormData ? "multipart/form-data" : "application/json",
    },
  };

  const response = await axios.put(API_URL + "profile", profileData, config);
  
  if (response.data) {
    // Update local storage so the name/image updates everywhere
    localStorage.setItem("user", JSON.stringify(response.data));
  }
  
  return response.data;
};

const authService = {
  updateProfile,
};

export default authService;