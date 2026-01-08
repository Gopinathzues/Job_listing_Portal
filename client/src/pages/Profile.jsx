import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { updateUserState } from "../features/auth/authSlice";

const Profile = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  // ALL EXISTING STATE & LOGIC (100% PRESERVED)
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    location: user?.location || "",
    password: "",
    password2: "",
  });

  const [resumeFile, setResumeFile] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [currentResumePath, setCurrentResumePath] = useState(user?.resumePath || null);
  const [currentLogoPath, setCurrentLogoPath] = useState(user?.logoPath || null);
  const [isLoading, setIsLoading] = useState(false);

  const { name, email, location, password, password2 } = formData;

  useEffect(() => {
    if (!user) {
      navigate("/login");
    }
  }, [user, navigate]);

  const onChange = (e) => {
    setFormData((prevState) => ({
      ...prevState,
      [e.target.name]: e.target.value,
    }));
  };

  const onFileChange = (e) => {
    setResumeFile(e.target.files[0]);
  };

  const onLogoFileChange = (e) => {
    setLogoFile(e.target.files[0]);
  };

  const onSubmit = async (e) => {
    e.preventDefault();

    if (password !== password2) {
      toast.error("Passwords do not match");
      return;
    }

    setIsLoading(true);

    const data = new FormData();
    data.append("name", name);
    data.append("email", email);
    data.append("location", location);

    if (password) {
      data.append("password", password);
    }

    if (resumeFile) {
      data.append("resume", resumeFile);
    }

    if (logoFile) {
      data.append("logo", logoFile);
    }

    try {
      const token = localStorage.getItem("token") || user.token;
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      };

      const response = await axios.put("/api/users/profile", data, config);
      const updatedUser = { ...user, ...response.data };
      dispatch(updateUserState(updatedUser));
      localStorage.setItem("user", JSON.stringify(updatedUser));

      setIsLoading(false);
      toast.success(response.data.message || "Profile updated successfully!");

      if (response.data.resumePath) {
        setCurrentResumePath(response.data.resumePath);
      }
      if (response.data.logoPath) {
        setCurrentLogoPath(response.data.logoPath);
      }

      setResumeFile(null);
      setLogoFile(null);
    } catch (error) {
      setIsLoading(false);
      const message = error.response?.data?.message || error.message;
      toast.error(message);
    }
  };

  // CLEAN PROFESSIONAL UI
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* HEADER */}
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            {user?.role === "employer" ? "Company Profile" : "User Profile"}
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Update your professional information and assets
          </p>
        </div>

        <div className="bg-white shadow-xl rounded-3xl overflow-hidden">
          <form onSubmit={onSubmit} className="p-8 lg:p-12">
            
            {/* BASIC INFO SECTION */}
            <section className="mb-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-8 border-b border-gray-200 pb-4">
                Basic Information
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">
                    {user?.role === "employer" ? "Company Name" : "Full Name"}
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={name}
                    onChange={onChange}
                    className="w-full px-4 py-4 border border-gray-200 rounded-2xl text-lg font-medium focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all duration-200 disabled:opacity-50"
                    disabled={isLoading}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={email}
                    onChange={onChange}
                    className="w-full px-4 py-4 border border-gray-200 rounded-2xl text-lg font-medium focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all duration-200 disabled:opacity-50"
                    disabled={isLoading}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">
                    Location
                  </label>
                  <input
                    type="text"
                    name="location"
                    value={location}
                    onChange={onChange}
                    placeholder="City, Country"
                    className="w-full px-4 py-4 border border-gray-200 rounded-2xl text-lg font-medium focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all duration-200 disabled:opacity-50"
                    disabled={isLoading}
                  />
                </div>
              </div>
            </section>

            {/* FILE UPLOAD SECTION */}
            <section className="mb-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-8 border-b border-gray-200 pb-4">
                {user?.role === "employer" ? "Company Assets" : "Professional Resume"}
              </h2>
              
              {user?.role === "employer" ? (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-4 uppercase tracking-wide">
                      Company Logo
                    </label>
                    <input
                      type="file"
                      name="logo"
                      onChange={onLogoFileChange}
                      accept="image/*"
                      className="w-full px-4 py-4 border-2 border-dashed border-gray-300 rounded-2xl text-sm text-gray-500 file:mr-4 file:py-3 file:px-6 file:rounded-xl file:border-0 file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 hover:border-blue-300 transition-all duration-200 cursor-pointer"
                      disabled={isLoading}
                    />
                  </div>
                  
                  {currentLogoPath && (
                    <div className="flex items-center p-6 bg-green-50 border border-green-200 rounded-2xl">
                      <img
                        src={`http://localhost:5000/${currentLogoPath}`}
                        alt="Current Logo"
                        className="w-16 h-16 rounded-xl object-cover border-4 border-green-200 mr-4 flex-shrink-0"
                      />
                      <div>
                        <p className="text-sm font-semibold text-green-800">Current Logo Active</p>
                        <p className="text-xs text-green-600">Ready for new upload</p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-4 uppercase tracking-wide">
                      Resume (PDF only)
                    </label>
                    <input
                      type="file"
                      name="resume"
                      onChange={onFileChange}
                      accept=".pdf"
                      className="w-full px-4 py-4 border-2 border-dashed border-gray-300 rounded-2xl text-sm text-gray-500 file:mr-4 file:py-3 file:px-6 file:rounded-xl file:border-0 file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 hover:border-blue-300 transition-all duration-200 cursor-pointer"
                      disabled={isLoading}
                    />
                  </div>
                  
                  {currentResumePath && (
                    <div className="flex items-center p-6 bg-green-50 border border-green-200 rounded-2xl">
                      <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mr-4 flex-shrink-0">
                        <span className="text-green-600 text-xl font-bold">📄</span>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-green-800">Current Resume</p>
                        <p className="text-xs text-green-600 truncate max-w-md">
                          {currentResumePath.split("/").pop()}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* PASSWORD SECTION */}
            <section className="mb-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-8 border-b border-gray-200 pb-4">
                Change Password (Optional)
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">
                    New Password
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={password}
                    onChange={onChange}
                    placeholder="Leave blank to keep current"
                    className="w-full px-4 py-4 border border-gray-200 rounded-2xl text-lg font-medium focus:ring-4 focus:ring-red-500/10 focus:border-red-500 transition-all duration-200"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    name="password2"
                    value={password2}
                    onChange={onChange}
                    placeholder="Must match new password"
                    className="w-full px-4 py-4 border border-gray-200 rounded-2xl text-lg font-medium focus:ring-4 focus:ring-red-500/10 focus:border-red-500 transition-all duration-200"
                  />
                </div>
              </div>

              {password && password !== password2 && (
                <p className="mt-4 text-red-600 text-sm font-medium ml-1 flex items-center gap-2">
                  <span className="w-5 h-5 text-red-500">⚠️</span>
                  Passwords do not match
                </p>
              )}
            </section>

            {/* SUBMIT BUTTON */}
            <div className="pt-8 border-t border-gray-200">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gray-900 hover:bg-black text-white py-6 px-8 rounded-3xl font-bold text-xl uppercase tracking-wide shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
              >
                {isLoading ? (
                  <>
                    <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Updating Profile...</span>
                  </>
                ) : (
                  <>
                    
                    Update Profile
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
