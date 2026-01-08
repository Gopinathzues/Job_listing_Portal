import React, { useState, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios"; // ✅ ADDED
import {
  fetchEmployerApplications,
  updateApplicationStatus,
} from "../features/applications/applicationSlice";
// --- GLOBAL CONSTANTS ---
const statusOptions = ["pending", "reviewed", "interview", "hired", "rejected"];
// --- 1. MODAL COMPONENT (Defined OUTSIDE to prevent re-render bugs) ---
const CandidateModal = ({ candidate, onClose }) => {
  if (!candidate) return null;

  const handleDownload = (userId) => {
    // 1. Get the token
    const token = localStorage.getItem("token");

    // 2. Construct the URL with the token query parameter
    const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";
    const url = `${baseUrl}/api/users/downloadResume/${userId}?token=${token}`;

    // 3. Open the authorized link
    window.open(url, "_blank");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0f172a]/80 backdrop-blur-sm">
      <div className="bg-white w-full max-w-lg rounded-[2.5rem] overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-300">
        {/* Header */}
        <div className="bg-[#0f172a] p-8 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-6 right-6 text-slate-400 hover:text-white transition-colors"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 bg-emerald-500 rounded-2xl flex items-center justify-center text-slate-900 text-2xl font-black">
              {candidate.applicant?.name?.charAt(0) || "C"}
            </div>
            <div>
              <h2 className="text-2xl font-black">
                {candidate.applicant?.name}
              </h2>
              <p className="text-emerald-400 font-bold text-xs uppercase tracking-widest">
                {candidate.status}
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-8 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">
                Email
              </h4>
              <p className="text-slate-700 font-medium truncate">
                {candidate.applicant?.email}
              </p>
            </div>
            <div>
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">
                Location
              </h4>
              <p className="text-slate-700 font-medium">
                {candidate.seeker?.location || "Not Specified"}
              </p>
            </div>
          </div>

          <div>
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">
              Applied Position
            </h4>
            <p className="text-slate-900 font-bold text-lg">
              {candidate.job?.position || "General Role"}
            </p>
          </div>

          <div className="pt-2">
            <button
              onClick={() => handleDownload(candidate._id)}
              className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-emerald-500 hover:text-slate-900 transition-all mb-3 flex items-center justify-center gap-2"
            >
              <span>📄</span> Retrieve Full Resume
            </button>
            <button
              onClick={onClose}
              className="w-full py-4 bg-slate-100 text-slate-600 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-slate-200 transition-all"
            >
              Close Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- 2. MAIN LIST COMPONENT ---
const EmployerApplicationList = ({ applications: propApplications = [] }) => {
  const dispatch = useDispatch();
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const { user } = useSelector((state) => state.auth);
  const {
    employerApps: employerApplications,
    isLoading,
    isError,
    message,
  } = useSelector((state) => state.applications);
  const token = localStorage.getItem("token"); // ✅ FIXED: Direct access

  const allApplications =
    propApplications.length > 0 ? propApplications : employerApplications || [];
  // Status Color Helper
  const getStatusColor = (status) => {
  switch (status.toLowerCase()) {
    case 'pending': return 'bg-amber-100 text-amber-700';
    case 'interview': return 'bg-blue-100 text-blue-700';
    case 'hired': return 'bg-emerald-100 text-emerald-700';
    case 'rejected': return 'bg-rose-100 text-rose-700';
    default: return 'bg-slate-100 text-slate-700';
  }
};

  useEffect(() => {
    if (user && user.role?.toLowerCase() === "employer") {
      dispatch(fetchEmployerApplications());
    }
  }, [user, dispatch]);

  const handleStatusChange = async (appId, newStatus) => {
    try {
      // ✅ Use the correct standard PUT route
      await axios.put(
        `http://localhost:5000/api/applications/${appId}`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success(`Candidate status to ${newStatus}`);

      // ✅ CRITICAL: Re-fetch so the Redux store and UI dropdown update immediately
      dispatch(fetchEmployerApplications());
    } catch (error) {
      console.error("Update failed:", error);
      toast.error("Failed to save status change.");
    }
  };
  const handleDownload = (userId) => {
    // Open the download link in a new tab
    window.open(
      `http://localhost:5000/api/users/downloadResume/${userId}`,
      "_blank"
    );
  };

  const applicationsByJob = useMemo(() => {
    return (employerApplications || []).reduce((acc, application) => {
      const jobId = application.job?._id || "unknown";
      const jobTitle =
        application.job?.title ||
        application.job?.position ||
        "Unknown Position";

      if (!acc[jobId]) {
        acc[jobId] = { title: jobTitle, list: [] };
      }
      acc[jobId].list.push(application);
      return acc;
    }, {});
  }, [employerApplications]);

  if (isLoading)
    return (
      <p className="p-10 text-center text-blue-600 animate-pulse font-bold">
        Scanning Pipeline...
      </p>
    );
  if (isError)
    return <p className="p-10 text-center text-red-500">Error: {message}</p>;

  const jobIds = Object.keys(applicationsByJob);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end border-b pb-3">
        <h3 className="text-2xl font-black text-slate-900 tracking-tight">
          Applicant Tracking
        </h3>
        <span className="bg-slate-100 px-3 py-1 rounded-full text-xs font-bold text-slate-500">
          {(employerApplications || []).length} Total
        </span>
      </div>

      {jobIds.length === 0 ? (
        <div className="py-20 text-center bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-200">
          <p className="text-slate-400 font-medium italic">
            No applications received yet.
          </p>
        </div>
      ) : (
        <div className="space-y-10">
          {jobIds.map((jobId) => (
            <div
              key={jobId}
              className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100"
            >
              <h4 className="text-lg font-black text-slate-800 mb-6 flex items-center gap-2">
                <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                {applicationsByJob[jobId].list[0]?.job?.title ||
                  "Node.js Backend Engineer"}
              </h4>

              <div className="space-y-3">
                {applicationsByJob[jobId].list.map((app) => (
                  <div
                    key={app._id}
                    className="p-4 border border-slate-50 rounded-2xl flex justify-between items-center hover:bg-slate-50 transition-all"
                  >
                    <div>
                      <p className="font-bold text-slate-900">
                        {app.applicant?.name || "kira"}
                      </p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                        Applied {new Date(app.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <select
                        value={app.status}
                        onChange={(e) =>
                          handleStatusChange(app._id, e.target.value)
                        }
                        className={`p-2 border rounded-xl text-[10px] font-black uppercase tracking-widest cursor-pointer outline-none transition-all ${getStatusColor(
                          app.status
                        )}`}
                      >
                        {statusOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>

                      <button
                        onClick={() => setSelectedCandidate(app)}
                        className="px-4 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-500 hover:text-slate-900 transition-all"
                      >
                        Profile
                      </button>
                      <button
                        onClick={() => {
                          const appId = app._id;
                          const token = localStorage.getItem("token"); // Retrieve your saved token

                          // Construct URL with the token as a query parameter
                          const downloadUrl = `http://localhost:5000/api/users/downloadResume/${appId}?token=${token}`;

                          window.open(downloadUrl, "_blank");
                        }}
                        className="btn-download"
                        style={{
                          marginLeft: "10px",
                          padding: "5px 10px",
                          cursor: "pointer",
                        }}
                      >
                        Download Resume
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL CALL */}
      <CandidateModal
        candidate={selectedCandidate}
        onClose={() => setSelectedCandidate(null)}
      />
    </div>
  );
};

export default EmployerApplicationList;
