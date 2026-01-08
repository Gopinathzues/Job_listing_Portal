import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import axios from 'axios'; // Import axios for the cleanup call
import { 
  fetchEmployerApplications as getEmployerApps, 
  updateApplicationStatus 
} from '../features/applications/applicationSlice';

const EmployerApplications = () => {
  const dispatch = useDispatch();
  const { applications, isLoading } = useSelector((state) => state.applications);
  const { user } = useSelector((state) => state.auth); // Need user token for manual delete

  useEffect(() => {
    dispatch(getEmployerApps());
  }, [dispatch]);

  // --- NEW: Function to remove orphaned application records ---
  const handleRemoveOrphanedRecord = async (appId) => {
    if (window.confirm("This job has been deleted. Remove this application record from your list?")) {
      try {
        const config = {
          headers: { Authorization: `Bearer ${user.token}` },
        };
        // Ensure your backend has a DELETE route for applications
        await axios.delete(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/applications/${appId}`, config);
        toast.success("Application record removed");
        dispatch(getEmployerApps()); // Refresh list
      } catch (err) {
        toast.error("Failed to remove record");
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'accepted': return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    }
  };

  const handleStatusUpdate = async (appId, newStatus) => {
    try {
      await dispatch(updateApplicationStatus({ appId, status: newStatus })).unwrap();
      toast.success(`Candidate status updated to ${newStatus}`);
    } catch (err) {
      toast.error(err || "Failed to update status");
    }
  };

  const handleDownload = (appId) => {
    const url = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/users/downloadResume/${appId}`;
    window.open(url, '_blank');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-6"></div>
          <p className="text-xl font-semibold text-gray-600">Loading applications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">Candidate Applications</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">Review and manage applications for your job postings</p>
        </div>

        <div className="bg-white shadow-2xl rounded-3xl overflow-hidden">
          <div className="p-8 lg:p-12">
            {applications.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                <div className="bg-gray-50 p-6 rounded-2xl text-center">
                  <p className="text-3xl font-bold text-gray-900">{applications.length}</p>
                  <p className="text-sm text-gray-600 uppercase tracking-wide font-semibold">Total Applications</p>
                </div>
                <div className="bg-gray-50 p-6 rounded-2xl text-center">
                  <p className="text-3xl font-bold text-green-600">{applications.filter(app => app.status === 'accepted').length}</p>
                  <p className="text-sm text-gray-600 uppercase tracking-wide font-semibold">Shortlisted</p>
                </div>
                <div className="bg-gray-50 p-6 rounded-2xl text-center">
                  <p className="text-3xl font-bold text-yellow-600">{applications.filter(app => app.status === 'pending').length}</p>
                  <p className="text-sm text-gray-600 uppercase tracking-wide font-semibold">Pending Review</p>
                </div>
              </div>
            )}

            {applications.length === 0 ? (
              <div className="text-center py-24">
                <div className="w-24 h-24 bg-gray-100 rounded-3xl mx-auto mb-8 flex items-center justify-center">
                  <span className="text-4xl text-gray-400">📋</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">No Applications Yet</h3>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {applications.map((app) => (
                  <div key={app._id} className="group bg-gray-50 hover:bg-white border border-gray-200 rounded-2xl p-6 transition-all duration-200 shadow-sm hover:shadow-xl">
                    
                    <div className="flex items-start justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-bold text-lg shadow-lg">
                          {app.seeker?.name?.charAt(0)?.toUpperCase() || "C"}
                        </div>
                        <div>
                          <h4 className="text-xl font-bold text-gray-900">{app.seeker?.name || "Anonymous"}</h4>
                          <p className="text-sm text-gray-600 truncate max-w-[150px]">{app.seeker?.email || "Email hidden"}</p>
                        </div>
                      </div>
                      <span className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wide border ${getStatusColor(app.status)}`}>
                        {app.status}
                      </span>
                    </div>

                    {/* JOB INFO SECTION - UPDATED LOGIC */}
                    <div className={`mb-6 p-4 rounded-xl border ${!app.job ? 'bg-red-50 border-red-100' : 'bg-white border-gray-100'}`}>
                      <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Applied for:</p>
                      {app.job ? (
                        <>
                          <p className="font-bold text-lg text-gray-900">{app.job?.position || "Loading Position Details..."}</p>
                          <p className="text-sm text-gray-600">{app.job?.company || "Company info pending"}</p>
                        </>
                      ) : (
                        <p className="font-bold text-lg text-red-600 italic">Position no longer available</p>
                      )}
                    </div>

                    {/* ACTION BUTTONS - UPDATED LOGIC */}
                    <div className="space-y-3">
                      <button 
                        onClick={() => handleDownload(app._id)}
                        className="w-full bg-white border-2 border-gray-200 hover:border-blue-300 text-gray-700 py-3 rounded-xl font-semibold text-sm transition-all"
                      >
                        Download Resume
                      </button>

                      {app.job ? (
                        <div className="grid grid-cols-2 gap-3 pt-2">
                          <button 
                            onClick={() => handleStatusUpdate(app._id, 'accepted')}
                            disabled={app.status === 'accepted'}
                            className="py-4 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-bold text-xs uppercase rounded-xl transition-all"
                          >
                            Shortlist
                          </button>
                          <button 
                            onClick={() => handleStatusUpdate(app._id, 'rejected')}
                            disabled={app.status === 'rejected'}
                            className="py-4 bg-white border border-gray-200 hover:border-red-300 text-gray-700 hover:text-red-700 font-bold text-xs uppercase rounded-xl transition-all"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        /* SHOW REMOVE BUTTON IF JOB IS DELETED */
                        <button 
                          onClick={() => handleRemoveOrphanedRecord(app._id)}
                          className="w-full py-4 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-widest rounded-xl shadow-lg transition-all"
                        >
                          Clear Deleted Job Record
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployerApplications;