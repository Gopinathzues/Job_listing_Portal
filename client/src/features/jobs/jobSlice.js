import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import jobService from "./jobService";

// --- Initial State ---
const initialState = {
  jobs: [], // All jobs (for public view)
  myJobs: [], // Jobs posted by the logged-in employer
  singleJob: null, 
  isError: false,
  isSuccess: false,
  isLoading: false,
  isError: false,
  message: "",
};

export const getJobById = createAsyncThunk(
  "jobs/getOne",
  async (id, thunkAPI) => {
    try {
      // This assumes your jobService has a getJob method
      return await jobService.getJob(id);
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// jobSlice.js createJob thunk
export const createJob = createAsyncThunk(
  'jobs/createJob',
  async (jobData, { getState }) => {
    const token = getState().auth.user?.token || localStorage.getItem('token');
    const response = await jobService.createJob(jobData, token);
    return response;
  }
);


export const getJobs = createAsyncThunk(
  "jobs/getJobs",
  async (filters, thunkAPI) => {
    try {
      console.log(" getJobs thunk STARTED");  // ← ADD THIS
      const token = thunkAPI.getState().auth.token;
      console.log(" Token in thunk:", token ? "EXISTS" : "MISSING");
      
      const result = await jobService.getJobs(filters, token);
      console.log("getJobs SUCCESS");  // ← ADD THIS
      return result;
    } catch (error) {
      console.error(" getJobs FAILED:", error.message);
      return thunkAPI.rejectWithValue(error.message);
    }
  }
);

export const getSeekerApplications = createAsyncThunk(
  "applications/getSeekerApps",
  async (_, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.token; // ← ADD THIS
      return await applicationService.getSeekerApplications(token);
    } catch (error) {
      return thunkAPI.rejectWithValue(error.message);
    }
  }
);

export const getMyJobs = createAsyncThunk(
  "jobs/getMyJobs",
  async (_, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.token;
      return await jobService.getMyJobs(token);
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error.message ||
        "Failed to fetch my jobs";
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const updateJob = createAsyncThunk(
  "jobs/update",
  async ({ id, jobData }, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user?.token || localStorage.getItem('token');
      // Replace with your actual service call
      const response = await axios.put(`http://localhost:5000/api/jobs/${id}`, jobData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const deleteJob = createAsyncThunk(
  "jobs/delete",
  async (id, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token;
      return await jobService.deleteJob(id, token);
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);
export const fetchJobs = createAsyncThunk("jobs/getAll", async (filters, thunkAPI) => {
  try {
    // 1. Get the state
    const state = thunkAPI.getState();
    
    // 2. Safely get the token (adjust 'auth' to match your store configuration)
    const token = state.auth?.user?.token || state.auth?.token; 

    if (!token) {
      console.error(" No token found in Redux state!");
      return thunkAPI.rejectWithValue("Not authorized, no token");
    }

    return await jobService.getJobs(filters, token);
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

// --- Slice Definition ---

export const jobSlice = createSlice({
  name: "job",
  initialState,
  reducers: {
    reset: (state) => {
      state.isLoading = false;
      state.isError = false;
      state.isSuccess = false;
      state.message = "";
      state.singleJob = null; // Clear details on reset
    },
  },
  extraReducers: (builder) => {
    builder
      // 👈 NEW: GET SINGLE JOB CASES
      .addCase(getJobById.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getJobById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.singleJob = action.payload;
      })
      .addCase(getJobById.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      // CREATE JOB
      .addCase(createJob.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(createJob.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.myJobs.push(action.payload);
      })
      .addCase(createJob.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      // GET ALL JOBS
      .addCase(getJobs.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getJobs.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.jobs = action.payload;
      })
      .addCase(getJobs.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      // GET MY JOBS
      .addCase(getMyJobs.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getMyJobs.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.myJobs = action.payload;
      })
      .addCase(getMyJobs.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(updateJob.fulfilled, (state, action) => {
  state.isLoading = false;
  state.isSuccess = true;
  // Update the job in the local state list immediately
  const index = state.myJobs.findIndex((job) => job._id === action.payload._id);
  if (index !== -1) {
    state.myJobs[index] = action.payload;
  }
})
      // DELETE JOB
      .addCase(deleteJob.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(deleteJob.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.myJobs = state.myJobs.filter(
          (job) => job._id !== action.meta.arg // Safer to use meta.arg for IDs
        );
      })
      .addCase(deleteJob.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      });
  },
});

export const { reset } = jobSlice.actions;
export default jobSlice.reducer;
