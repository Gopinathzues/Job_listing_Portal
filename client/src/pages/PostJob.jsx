import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { createJob, reset } from "../features/jobs/jobSlice.js";
import { useNavigate } from "react-router-dom";

const JOB_TYPES = ["Full-Time", "Part-Time", "Contract", "Internship"];

const PostJob = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [isChecking, setIsChecking] = useState(true);
  const { user, isLoading: authLoading } = useSelector((state) => state.auth);
  const { isLoading, isSuccess, isError, message } = useSelector(
    (state) => state.jobs
  );

  const [formData, setFormData] = useState({
    position: "",
    company: user?.name || "",
    location: user?.location || "",
    salary: "",
    jobType: "Full-Time",
    description: "",
    requirements: [],
  });
  const [tagInput, setTagInput] = useState("");

// Function to add tag on Enter or Comma
const handleKeyDown = (e) => {
  if (e.key === 'Enter' || e.key === ',') {
    e.preventDefault();
    const tag = tagInput.trim().replace(',', '');
    if (tag && !formData.requirements.includes(tag)) {
      setFormData({
        ...formData,
        requirements: [...formData.requirements, tag]
      });
      setTagInput("");
    }
  }
};

// Function to remove tag
const removeTag = (indexToRemove) => {
  setFormData({
    ...formData,
    requirements: formData.requirements.filter((_, index) => index !== indexToRemove)
  });
};
  const { position, company, location, salary, jobType, description } =
    formData;

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsChecking(false);
    }, 500);

    if (!isChecking && !authLoading) {
      if (!user) {
        navigate("/login");
      } else if (user.role !== "employer") {
        toast.error("Only employers can post jobs.");
        navigate("/dashboard");
      }
    }

    if (isSuccess) {
      toast.success("Job posted successfully!");
      dispatch(reset());
      navigate("/dashboard");
    }

    if (isError) {
      toast.error(message || "Failed to post job");
      dispatch(reset());
    }

    return () => clearTimeout(timer);
  }, [
    user,
    authLoading,
    isChecking,
    isSuccess,
    isError,
    message,
    navigate,
    dispatch,
  ]);

  if (isChecking || authLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p>Verifying session...</p>
      </div>
    );
  }

  const onChange = (e) => {
    setFormData((prevState) => ({
      ...prevState,
      [e.target.name]: e.target.value,
    }));
  };

//  const onJobSubmit = async (e) => {
//   e.preventDefault();
  
//   const token = localStorage.getItem('token');
//   if (!token) {
//     toast.error('Please login first');
//     return;
//   }
  
//   try {
//     // ✅ FIXED: dispatch + token
//     await dispatch(createJob(jobData)).unwrap();
    
//     toast.success('New Job Posted Successfully! 🎉');
    
//     // Reset form
//     setJobData({
//       position: '', company: '', location: '', 
//       salary: '', jobType: '', description: ''
//     });
    
//     // Refresh jobs
//     dispatch(getMyJobs());
    
//   } catch (error) {
//     toast.error(error || 'Failed to post job');
//   }
// };

  const onSubmit = async (e) => {
  e.preventDefault();
  
  const jobData = {
    position,
    company,
    location,
    salary: Number(salary),
    jobType,
    description,
    requirements: formData.requirements,
  };
  
  console.log("📤 jobData being sent:", jobData);
  
  // ✅ TOKEN + DISPATCH (jobSlice handles service call)
  const token = localStorage.getItem('token');
  if (!token) {
    toast.error('Please login first');
    return;
  }
  
  try {
    await dispatch(createJob(jobData)).unwrap();  // ✅ FIXED
    toast.success('New Job Posted Successfully! 🎉');
  } catch (error) {
    toast.error(error || 'Failed to post job');
  }
};


  if (authLoading || !user) {
    return (
      <div className="p-20 text-center text-xl">Checking authentication...</div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] p-6 lg:p-12 font-sans">
      <div className="max-w-4xl mx-auto">
        {/* HEADER SECTION */}
        <header className="mb-12">
          <div className="flex items-center gap-3 mb-2">
            <span className="h-1 w-12 bg-emerald-500 rounded-full"></span>
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-emerald-600">
              Employer Command Center
            </span>
          </div>
          <h1 className="text-5xl font-black text-[#0f172a] tracking-tighter">
            Post New JOB
          </h1>
        </header>

        <form onSubmit={onSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* LEFT COLUMN: PRIMARY DETAILS (GLASS CARD) */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white/70 backdrop-blur-xl p-8 rounded-[2.5rem] shadow-2xl shadow-slate-200/60 border border-white/40">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-8 flex items-center gap-2">
                <span className="p-1 bg-slate-100 rounded-md">01</span> Role Blueprint
              </h3>
              
              <div className="space-y-6">
                {/* Position Title */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-500 ml-1">Position Title</label>
                  <input
                    type="text"
                    name="position"
                    value={position}
                    onChange={onChange}
                    placeholder="e.g. Senior Product Designer"
                    className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-emerald-500/10 transition-all font-bold text-slate-800 placeholder:text-slate-300"
                  />
                </div>

                {/* Mission Description */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-500 ml-1">Mission Description</label>
                  <textarea
                    name="description"
                    value={description}
                    onChange={onChange}
                    rows="6"
                    placeholder="What will this person achieve?"
                    className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-emerald-500/10 transition-all font-bold text-slate-800 placeholder:text-slate-300 resize-none"
                  />
                </div>

                {/* TECHNICAL STACK (INTEGRATED HERE) */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-500 ml-1">Technical Stack / Requirements</label>
                  <div className="flex flex-wrap gap-2 p-3 bg-slate-50 rounded-2xl border border-slate-100 min-h-[60px] focus-within:ring-4 focus-within:ring-emerald-500/10 transition-all">
                    {formData.requirements.map((req, index) => (
                      <span key={index} className="flex items-center gap-2 px-3 py-1 bg-white border border-slate-200 text-[#0f172a] font-bold text-xs rounded-lg shadow-sm animate-in fade-in zoom-in duration-200">
                        {req}
                        <button 
                          type="button" 
                          onClick={() => removeTag(index)}
                          className="hover:text-rose-500 transition-colors"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                    <input
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder={formData.requirements.length === 0 ? "Type skill and Enter" : ""}
                      className="flex-1 bg-transparent border-none outline-none font-bold text-slate-800 placeholder:text-slate-300 min-w-[120px]"
                    />
                  </div>
                  <p className="text-[9px] text-slate-400 font-medium ml-1 italic">Press Enter or use a comma to separate skills.</p>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: LOGISTICS (CHARCOAL CARD) */}
          <div className="space-y-6">
            <div className="bg-[#0f172a] p-8 rounded-[2.5rem] text-white shadow-2xl border border-slate-800">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-emerald-400 mb-8 flex items-center gap-2">
                <span className="p-1 bg-slate-800 rounded-md text-white">02</span> Logistics
              </h3>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Annual Salary (USD)</label>
                  <input
                    type="number"
                    name="salary"
                    value={salary}
                    onChange={onChange}
                    className="w-full px-5 py-3 bg-slate-800/50 border border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 font-bold text-white outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Job Type</label>
                  <select
                    name="jobType"
                    value={jobType}
                    onChange={onChange}
                    className="w-full px-5 py-3 bg-slate-800/50 border border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 font-bold text-white outline-none"
                  >
                    {JOB_TYPES.map((type) => (
                      <option key={type} value={type} className="bg-slate-900">{type}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Location</label>
                  <input
                    type="text"
                    name="location"
                    value={location}
                    onChange={onChange}
                    className="w-full px-5 py-3 bg-slate-800/50 border border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 font-bold text-white outline-none"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-6 bg-emerald-500 hover:bg-emerald-400 text-[#0f172a] rounded-[2.5rem] font-black uppercase tracking-[0.2em] shadow-xl shadow-emerald-500/20 transition-all active:scale-95 disabled:opacity-50 flex justify-center items-center"
            >
              {isLoading ? "Synchronizing..." : "Post a job"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PostJob;
