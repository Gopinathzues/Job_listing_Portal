import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  getJobs,
  getMyJobs,
  createJob,
  deleteJob,
  reset as resetJobs,
} from "../features/jobs/jobSlice";
import {
  getSeekerApplications,
  fetchEmployerApplications,
  reset as resetApps,
  applyToJob,
  withdrawApplication,
} from "../features/applications/applicationSlice";
import JobForm from "../components/JobForm";
import EmployerApplicationList from "../components/EmployerApplicationList";
import JobFilter from "../components/JobFilter";

const Dashboard = () => {
  // ==================== ALL EXISTING LOGIC (UNCHANGED) ====================
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const { user, token } = useSelector((state) => state.auth);
  const {
    seekerApps,
    employerApps,
    isLoading: appsLoading,
    isError: appsError,
    message,
  } = useSelector((state) => state.applications);
  const {
    jobs,
    myJobs,
    isLoading: jobsLoading,
    isError: jobsError,
    message: jobsMessage,
  } = useSelector((state) => state.jobs);

  const [jobData, setJobData] = useState({
    position: "",
    company: "",
    jobType: "Full-Time",
  });
  const [editingJob, setEditingJob] = useState(null);
  const [jobFilters, setJobFilters] = useState({
    location: "",
    jobType: "",
    minSalary: "",
  });

  const role = user?.role || "";
  const isEmployer = role.toLowerCase() === "employer";
  const liveJobsCount = myJobs.filter(
    (job) => (job.employer?._id || job.employer) === (user?._id || user?.id)
  ).length;

  // ==================== ALL EXISTING FUNCTIONS (UNCHANGED) ====================
  const fetchDashboardData = useCallback(() => {
    if (isEmployer) {
      dispatch(getMyJobs());
      dispatch(fetchEmployerApplications());
    } else {
      dispatch(getJobs(jobFilters));
      dispatch(getSeekerApplications());
    }
  }, [dispatch, isEmployer, jobFilters]);

  const handleFilterChange = (newFilters) => setJobFilters(newFilters);

  const onJobSubmit = async (e) => {
    e.preventDefault();
    if (!jobData.position || !jobData.company) {
      return toast.warn("Please fill in both fields");
    }

    try {
      const response = await axios.post(
        "http://localhost:5000/api/jobs",
        jobData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success("New Job Posted!");
      setJobData({ position: "", company: "", jobType: "Full-Time" });
      fetchDashboardData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to post job");
    }
  };

  const handleCreateJob = async (data) => {
    try {
      const response = await axios.post(
        "http://localhost:5000/api/jobs",
        data,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.status === 201) {
        toast.success("Job created successfully!");
        dispatch(getMyJobs());
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to create job.");
    }
  };

  const handleUpdateJob = async (updatedData) => {
    try {
        const response = await axios.put(
            `http://localhost:5000/api/jobs/${editingJob._id}`, 
            updatedData,
            { headers: { Authorization: `Bearer ${token}` } }
        );

        if (response.data) {
            toast.success("Job updated successfully!");
            setEditingJob(null);
            fetchDashboardData();
        }
    } catch (error) {
        toast.error(error.response?.data?.message || "Update failed");
    }
  };

  const handleEditClick = (job) => {
    setEditingJob(job);
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm(
      "Are you sure you want to delete this job? All associated applications will be lost."
    )) return;

    try {
      await axios.delete(`http://localhost:5000/api/jobs/${jobId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      toast.success("Job deleted successfully");
      fetchDashboardData();
    } catch (error) {
      toast.error("Failed to delete job");
    }
  };

  const handleApplyToJob = (id) => {
    const jobIdString = typeof id === "object" ? id._id : id;
    console.log("Applying to Job ID:", jobIdString);
    dispatch(applyToJob(jobIdString));
  };

  const handleWithdrawApplication = (applicationId) => {
    if (window.confirm("Withdraw this application?")) {
      dispatch(withdrawApplication(applicationId));
    }
  };

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    fetchDashboardData();

    return () => {
      dispatch(resetJobs());
      dispatch(resetApps());
    };
  }, [user, isEmployer, dispatch, navigate, fetchDashboardData]);

  if (!user) return null;

  // ==================== FIXED CLEAN UI ====================
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      {/* HEADER */}
      <div className="max-w-7xl mx-auto mb-12">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-3">
              {isEmployer ? "Employer Dashboard" : "Job Seeker Dashboard"}
            </h1>
            <p className="text-xl text-gray-600">
              {isEmployer 
                ? `Managing ${liveJobsCount} active jobs` 
                : `Tracking ${seekerApps?.length || 0} applications`
              }
            </p>
          </div>
          
          {isEmployer && (
            <div className="flex items-center gap-3">
              <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
                <button 
                  onClick={onJobSubmit}
                  disabled={!jobData.position || !jobData.company}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold text-sm shadow-md hover:shadow-lg transition-all duration-200 flex items-center gap-2 disabled:opacity-50"
                >
                  + Post New Job
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* SIDEBAR - Employer Only */}
        {isEmployer && (
          <aside className="lg:col-span-1 bg-white rounded-2xl border border-gray-200 shadow-sm p-8 sticky top-24 h-fit">
            <h3 className="text-lg font-bold text-gray-900 mb-6 border-b border-gray-100 pb-4">
              Quick Job Post
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Job Position
                </label>
                <input
                  type="text"
                  placeholder="e.g., Senior Developer"
                  value={jobData.position}
                  onChange={(e) => setJobData({ ...jobData, position: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Company Name
                </label>
                <input
                  type="text"
                  placeholder="e.g., Tech Corp"
                  value={jobData.company}
                  onChange={(e) => setJobData({ ...jobData, company: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                />
              </div>
              <button
                onClick={onJobSubmit}
                disabled={!jobData.position || !jobData.company}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-xl font-semibold text-sm shadow-md hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                Post Job Now
              </button>
            </div>
          </aside>
        )}

        {/* MAIN CONTENT */}
        <main className={isEmployer ? "lg:col-span-3" : "lg:col-span-4"}>
          
          {isEmployer ? (
            /* EMPLOYER VIEW */
            <div className="space-y-8">
              
              {/* STATS */}
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200">
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm font-semibold">Active Jobs</span>
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                     
                    </div>
                  </div>
                  <p className="text-3xl font-bold text-gray-900 mb-1">{liveJobsCount}</p>
                  <p className="text-sm text-gray-500">Live postings</p>
                </div>
                
                <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200">
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-sm font-semibold">Applications</span>
                    <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                   
                    </div>
                  </div>
                  <p className="text-3xl font-bold text-gray-900 mb-1">{employerApps?.length || 0}</p>
                  <p className="text-sm text-gray-500">Total received</p>
                </div>
                
                <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200">
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-lg text-sm font-semibold">Response Rate</span>
                    <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                      
                    </div>
                  </div>
                  <p className="text-3xl font-bold text-gray-900 mb-1">94%</p>
                  <p className="text-sm text-gray-500">Within 24hrs</p>
                </div>
              </div>

              {/* JOBS TABLE */}
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-8 border-b border-gray-100">
                  <div className="flex flex-col lg:flex-row gap-4 justify-between items-start lg:items-center">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 mb-1">Your Job Listings</h2>
                      <p className="text-gray-600 text-sm">Manage all active job postings</p>
                    </div>
                    <input 
                      type="text" 
                      placeholder="Search jobs..."
                      className="flex-1 max-w-md px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    />
                  </div>
                </div>
                
                {jobsLoading ? (
                  <div className="py-16 text-center">
                    <div className="w-12 h-12 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600 font-medium">Loading your jobs...</p>
                  </div>
                ) : myJobs.length === 0 ? (
                  <div className="py-16 text-center">
                    <div className="w-20 h-20 bg-gray-100 rounded-2xl mx-auto mb-6 flex items-center justify-center">
                      <span className="text-3xl">📋</span>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">No active jobs</h3>
                    <p className="text-gray-600">Use the quick post form to create your first listing</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="px-8 py-6 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">Job Details</th>
                          <th className="px-8 py-6 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">Type</th>
                          <th className="px-8 py-6 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">Status</th>
                          <th className="px-8 py-6 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">Applications</th>
                          <th className="px-8 py-6 text-right text-sm font-bold text-gray-700 uppercase tracking-wider">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {myJobs.map((job) => (
                          <tr key={job._id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-8 py-6">
                              <div className="font-bold text-xl text-gray-900">{job.position || job.title}</div>
                              <div className="text-gray-600 mt-1">{job.company}</div>
                            </td>
                            <td className="px-8 py-6">
                              <span className="px-4 py-2 bg-blue-100 text-blue-800 rounded-xl text-sm font-semibold">
                                {job.jobType || job.type}
                              </span>
                            </td>
                            <td className="px-8 py-6">
                              <span className="px-4 py-2 bg-green-100 text-green-800 rounded-xl text-sm font-semibold flex items-center gap-2">
                                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                Active
                              </span>
                            </td>
                            <td className="px-8 py-6">
                              <span className="text-lg font-bold text-gray-900">1</span>
                            </td>
                            <td className="px-8 py-6 text-right space-x-3">
                              <button 
                                onClick={() => handleEditClick(job)}
                                className="text-blue-600 hover:text-blue-800 font-semibold text-sm px-4 py-2 rounded-xl hover:bg-blue-50 transition-all"
                              >
                                Edit
                              </button>
                              <button 
                                onClick={() => handleDeleteJob(job._id)}
                                className="text-red-600 hover:text-red-800 font-semibold text-sm px-4 py-2 rounded-xl hover:bg-red-50 transition-all"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

            </div> 
          ) : (
            /* SEEKER VIEW */
            <div className="space-y-8">
              
              {/* APPLICATIONS */}
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
                <div className="flex justify-between items-center mb-8">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-1">My Applications</h2>
                    <p className="text-gray-600">{seekerApps?.length || 0} active applications</p>
                  </div>
                  <span className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold text-lg">
                    {seekerApps?.length || 0}
                  </span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {seekerApps?.map((app) => (
                    <div key={app._id} className="border border-gray-200 rounded-2xl p-6 hover:shadow-md transition-all">
                      <h4 className="font-bold text-lg text-gray-900 mb-2">{app.job?.title || app.job?.position}</h4>
                      <p className="text-gray-600 mb-4">{app.job?.company}</p>
                      <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                        <span className="text-sm text-gray-500">
                          {new Date(app.createdAt).toLocaleDateString()}
                        </span>
                        <span className={`px-4 py-2 rounded-xl text-sm font-bold ${
                          app.status === "accepted" ? "bg-green-100 text-green-800" :
                          app.status === "rejected" ? "bg-red-100 text-red-800" :
                          "bg-blue-100 text-blue-800"
                        }`}>
                          {app.status}
                        </span>
                      </div>
                    </div>
                  )) || (
                    <div className="col-span-full text-center py-16">
                      <div className="w-20 h-20 bg-gray-100 rounded-2xl mx-auto mb-6 flex items-center justify-center">
                        <span className="text-3xl">📄</span>
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">No applications</h3>
                      <p className="text-gray-600">Browse jobs below to get started</p>
                    </div>
                  )}
                </div>
              </div>

              {/* JOBS SECTION */}
              <div className="space-y-6">
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
                  <JobFilter onFilterChange={handleFilterChange} />
                </div>
                
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                  <div className="p-8 border-b border-gray-100">
                    <h2 className="text-2xl font-bold text-gray-900 mb-1">Job Opportunities</h2>
                    <p className="text-gray-600">Latest openings matching your skills</p>
                  </div>
                  
                  <div className="p-8">
                    {jobsLoading ? (
                      <div className="text-center py-16">
                        <div className="w-16 h-16 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-6"></div>
                        <p className="text-xl font-semibold text-gray-600">Loading jobs...</p>
                      </div>
                    ) : jobs.length === 0 ? (
                      <div className="text-center py-16">
                        <div className="w-24 h-24 bg-gray-100 rounded-2xl mx-auto mb-8 flex items-center justify-center">
                          <span className="text-4xl">🔍</span>
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-4">No jobs found</h3>
                        <button
                          onClick={() => setJobFilters({ location: "", jobType: "", minSalary: "" })}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all"
                        >
                          Clear Filters
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {jobs.map((job) => {
                          const hasApplied = seekerApps?.some((app) => app.job?._id === job._id);
                          return (
                            <div key={job._id} className="group border border-gray-200 rounded-2xl p-6 hover:shadow-lg transition-all hover:-translate-y-1">
                              <div className="flex items-start gap-4 mb-6">
                                <div className="w-14 h-14 bg-gray-100 rounded-xl flex items-center justify-center text-2xl font-bold text-gray-600 group-hover:bg-blue-100 group-hover:text-blue-600 transition-all flex-shrink-0">
                                  {job.position?.charAt(0) || job.title?.charAt(0) || "J"}
                                </div>
                                <div className="flex-1">
                                  <h4 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                                    {job.position || job.title}
                                  </h4>
                                  <p className="text-lg font-semibold text-gray-700 mb-4">{job.company}</p>
                                  <div className="flex flex-wrap gap-2">
                                    <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-sm font-semibold">
                                      {job.location || "Remote"}
                                    </span>
                                    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm font-bold">
                                      ${job.salary?.toLocaleString()}
                                    </span>
                                    <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-sm font-semibold">
                                      {job.jobType || job.type}
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <button
                                onClick={() => handleApplyToJob(job)}
                                disabled={hasApplied}
                                className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${
                                  hasApplied
                                    ? "bg-gray-100 text-gray-500 cursor-not-allowed border border-gray-200"
                                    : "bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl"
                                }`}
                              >
                                {hasApplied ? "✓ Applied" : "Apply Now"}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div> 
          )}
        </main>
      </div> {/* ✅ Properly closed main grid container */}
    </div>
  );
};

export default Dashboard;
