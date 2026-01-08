import applicationService from "./applicationService";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const getAuthToken = (thunkAPI) => {
  const state = thunkAPI.getState();
  return state.auth.token || state.auth.user?.token;
};
const API_BASE = "http://localhost:5000/api/applications";

// --- 1. UNIFIED THUNKS ---
// client/src/features/applications/applicationSlice.js
export const applyToJob = createAsyncThunk(
  "applications/apply",
  async (id, thunkAPI) => {
    try {
      // Use the token directly from the auth state
      const token = thunkAPI.getState().auth.token;

      // Ensure jobId is a flat string
      const jobId = typeof id === "object" ? id._id || id.jobId : id;

      return await applicationService.applyToJob({ jobId }, token);
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to apply"
      );
    }
  }
);
export const getSeekerApplications = createAsyncThunk(
  "applications/getSeeker",
  async (_, thunkAPI) => {
    try {
      // Use the correct state path for your token
      const token =
        thunkAPI.getState().auth.token || thunkAPI.getState().auth.user?.token;

      if (!token) return thunkAPI.rejectWithValue("No token found");

      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };

      // Ensure this URL matches your backend route
      const response = await axios.get(
        "http://localhost:5000/api/applications",
        config
      );
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Could not load applications"
      );
    }
  }
);

export const fetchEmployerApplications = createAsyncThunk(
  "applications/fetchEmployer",
  async (_, thunkAPI) => {
    try {
      const token = getAuthToken(thunkAPI); // Uses the helper you added
      const config = { headers: { Authorization: `Bearer ${token}` } };

      // Ensure this URL is exactly /api/applications/employer
      const response = await axios.get(
        "http://localhost:5000/api/applications/employer",
        config
      );
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Error fetching applications"
      );
    }
  }
);

export const getEmployerApps = fetchEmployerApplications;

export const withdrawApplication = createAsyncThunk(
  "applications/withdraw",
  async (appId, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.token || thunkAPI.getState().auth.user?.token;
      await axios.delete(`http://localhost:5000/api/applications/${appId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return appId; // Return ID to remove it from state locally
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || "Withdrawal failed");
    }
  }
);

// Get seeker applications
export const updateApplicationStatus = createAsyncThunk(
  "applications/updateStatus",
  async ({ appId, status }, thunkAPI) => {
    try {
      const token = getAuthToken(thunkAPI); // Use the helper here!
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const { data } = await axios.put(
        `${API_BASE}/${appId}/status`,
        { status },
        config
      );
      return data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || error.message
      );
    }
  }
);

// --- 2. THE SLICE ---

const applicationSlice = createSlice({
  name: "applications",
  initialState: {
    applications: [], // General list
    employerApps: [], // Employer dashboard specific
    seekerApps: [], // Seeker dashboard specific
    isLoading: false,
    isSuccess: false,
    isError: false,
    message: "",
  },
  reducers: {
    reset: (state) => {
      state.isLoading = false;
      state.isSuccess = false;
      state.isError = false;
      state.message = "";
    },
  },
  extraReducers: (builder) => {
    builder
      // Apply to Job
      .addCase(applyToJob.fulfilled, (state, action) => {
        state.isLoading = false;
        
        state.isSuccess = true;
        state.message = "Application deployed successfully!";
      })
      // Fetch Employer Apps
      .addCase(fetchEmployerApplications.fulfilled, (state, action) => {
        state.isLoading = false;
        state.employerApps = action.payload.filter(app => app.job !== null);
        state.employerApps = action.payload;
        state.applications = action.payload;
      })
      // Fetch Seeker Apps
      .addCase(getSeekerApplications.fulfilled, (state, action) => {
        state.isLoading = false;
        
        state.seekerApps = action.payload;
      })
      // Withdraw
      .addCase(withdrawApplication.fulfilled, (state, action) => {
        state.isLoading = false;
        state.seekerApps = state.seekerApps.filter(
          (app) => app._id !== action.payload
        );
      })
      // Update Status
      .addCase(updateApplicationStatus.fulfilled, (state, action) => {
        state.isLoading = false;
        // This line handles both { application: {...} } and just {...}
        const updated = action.payload.application || action.payload;

        if (updated && updated._id) {
          state.employerApps = state.employerApps.map((app) =>
            app._id === updated._id ? { ...app, ...updated } : app
          );
        }
      })
      // Global Loading/Error Matchers
      .addMatcher(
        (action) => action.type.endsWith("/pending"),
        (state) => {
          state.isLoading = true;
          state.isError = false;
        }
      )
      .addMatcher(
        (action) => action.type.endsWith("/rejected"),
        (state, action) => {
          state.isLoading = false;
          state.isError = true;
          state.message = action.payload;
        }
      );
  },
});

export const { reset } = applicationSlice.actions;
export default applicationSlice.reducer;
