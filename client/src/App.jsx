import React from "react";
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation, Outlet } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout, reset } from "./features/auth/authSlice";
// Pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import PostJob from "./pages/PostJob";
import EmployerApplications from "./pages/EmployerApplications";
import JobDetails from "./pages/JobDetails";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// --- 1. CLEAN PROFESSIONAL SIDEBAR ---
const Sidebar = () => {
  const { user } = useSelector((state) => state.auth);
  const location = useLocation();
  const dispatch = useDispatch();
  
  const onLogout = () => {
    dispatch(logout());
    dispatch(reset());
  };

  const isActive = (path) => 
    location.pathname === path 
      ? "bg-blue-600 text-white shadow-sm" 
      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900";

  return (
    <div className="w-64 bg-white border-r border-gray-200 shadow-sm h-screen sticky top-0 flex-shrink-0">
      {/* LOGO */}
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-lg">CH</span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 leading-tight">CoreHire</h1>
            <p className="text-xs text-gray-500 font-semibold uppercase tracking-wide">Job Portal</p>
          </div>
        </div>
      </div>

      {/* NAVIGATION */}
      <nav className="flex-1 p-4 space-y-1">
        <div className="px-2 py-4">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-2 mb-4">Main Menu</p>
        </div>
        
        <Link 
          to="/dashboard" 
          className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition-all ${isActive('/dashboard')}`}
        >
          
          Dashboard
        </Link>

        <Link 
          to="/profile" 
          className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition-all ${isActive('/profile')}`}
        >
          
          Profile
        </Link>

        {user?.role === "employer" && (
          <>
            <Link 
              to="/post-job" 
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition-all ${isActive('/post-job')}`}
            >
              
              Post Job
            </Link>
            <Link 
              to="/employer/applications" 
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition-all ${isActive('/employer/applications')}`}
            >
              
              Applications
            </Link>
          </>
        )}
      </nav>

      {/* USER PROFILE & LOGOUT */}
      <div className="p-4 border-t border-gray-100">
        <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl mb-4 hover:bg-gray-100 transition-all">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-md flex-shrink-0">
            {user?.email?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-gray-900 truncate">{user?.email}</p>
            <p className="text-xs font-bold text-blue-600 uppercase tracking-wide">
              {user?.role || "User"}
            </p>
          </div>
        </div>
        <button 
          onClick={onLogout}
          className="w-full bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 py-3 px-4 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 hover:shadow-sm"
        >
          <span className="text-lg">🚪</span>
          Logout
        </button>
      </div>
    </div>
  );
};

// --- 2. CLEAN LAYOUT WITH OUTLET ---
const Layout = ({ children }) => {
  const { user } = useSelector((state) => state.auth);
  
  if (!user) return <>{children}</>;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 min-w-0 overflow-hidden">
        <div className="h-full overflow-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

// --- 3. CLEAN ROUTE GUARDS ---
const ProtectedRoute = ({ element }) => {
  const { user } = useSelector((state) => state.auth);
  return user ? <Layout>{element}</Layout> : <Navigate to="/login" replace />;
};

const EmployerRoute = ({ element }) => {
  const { user } = useSelector((state) => state.auth);
  if (!user) return <Navigate to="/login" replace />;
  return user.role === "employer" ? <Layout>{element}</Layout> : <Navigate to="/dashboard" replace />;
};

// --- 4. PERFECT MAIN APP ---
const App = () => {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50 antialiased">
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* Protected Routes */}
          <Route path="/dashboard" element={<ProtectedRoute element={<Dashboard />} />} />
          <Route path="/profile" element={<ProtectedRoute element={<Profile />} />} />
          <Route path="/jobs/:id" element={<ProtectedRoute element={<JobDetails />} />} />

          {/* Employer Only Routes */}
          <Route path="/post-job" element={<EmployerRoute element={<PostJob />} />} />
          <Route path="/employer/applications" element={<EmployerRoute element={<EmployerApplications />} />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
        <ToastContainer 
          position="bottom-right" 
          autoClose={4000} 
          hideProgressBar={false}
          theme="light"
          style={{ fontSize: '14px' }}
        />
      </div>
    </BrowserRouter>
  );
};

export default App;
