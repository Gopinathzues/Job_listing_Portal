import { configureStore } from '@reduxjs/toolkit';
// NOTE: Adjust the paths below if your slices are located elsewhere
import authReducer from '../features/auth/authSlice'; 
import jobsReducer from '../features/jobs/jobSlice'; 
import applicationReducer from '../features/applications/applicationSlice'; 

export const store = configureStore({
    reducer: {
        // Register your reducers (slices) here
        auth: authReducer, 
        jobs: jobsReducer,
        applications: applicationReducer, // <-- REGISTERED APPLICATION SLICE
    },
    // configureStore automatically sets up Redux DevTools and a default set of middleware
});