import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchEmployerApplications,
  updateApplicationStatus,
  reset,
} from "../features/applications/applicationSlice";

const STATUS_OPTIONS = ["pending", "reviewed", "interview", "rejected", "hired"];

const EmployerApplicationDashboard = () => {
  const dispatch = useDispatch();

  // auth slice: to get logged‑in employer
  const { user } = useSelector((state) => state.auth);

  // applications slice
  const { applications, isLoading, isError, message } = useSelector(
    (state) => state.applications
  );

  // Fetch applications for this employer on mount / when user changes
  useEffect(() => {
    if (user && (user._id || user.id)) {
      const userId = user._id || user.id;
      dispatch(fetchEmployerApplications(userId));
    }

    // Cleanup on unmount
    return () => {
      dispatch(reset());
    };
  }, [user, dispatch]);

  // Handler for updating the application status
  const handleStatusChange = (e, applicationId) => {
    const newStatus = e.target.value;
    if (!newStatus) return;

    dispatch(updateApplicationStatus({ appId: applicationId, status: newStatus }));
  };

  // --- Loading and Error States ---
  if (isLoading) {
    return (
      <div className="d-flex justify-content-center mt-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading applications...</span>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="alert alert-danger mt-3" role="alert">
        Error fetching applications: {message}
      </div>
    );
  }

  // --- Main Content ---
  return (
    <div className="container mt-4">
      <h2 className="mb-4">📋 Job Applications Management</h2>

      {/* Success/Status Update Alert */}
      {message && !isError && (
        <div
          className="alert alert-success alert-dismissible fade show"
          role="alert"
        >
          {message}
          <button
            type="button"
            className="btn-close"
            data-bs-dismiss="alert"
            aria-label="Close"
          ></button>
        </div>
      )}

      {/* Empty State */}
      {!applications || applications.length === 0 ? (
        <div className="alert alert-info">
          You have not received any applications for your posted jobs yet.
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-striped table-hover align-middle">
            <thead className="table-dark">
              <tr>
                <th>Applicant Email</th>
                <th>Job Position</th>
                <th>Company</th>
                <th>Date Applied</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((application) => (
                <tr key={application._id}>
                  {/* Applicant Email */}
                  <td>{application.applicant?.email || "N/A"}</td>

                  {/* Job Details */}
                  <td>{application.job?.position || "N/A"}</td>
                  <td>{application.job?.company || "N/A"}</td>

                  {/* Date Applied */}
                  <td>
                    {application.createdAt
                      ? new Date(application.createdAt).toLocaleDateString()
                      : "N/A"}
                  </td>

                  {/* Status Dropdown */}
                  <td>
                    <select
                      className="form-select form-select-sm"
                      value={application.status}
                      onChange={(e) => handleStatusChange(e, application._id)}
                      style={{ minWidth: "120px" }}
                    >
                      {STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default EmployerApplicationDashboard;
