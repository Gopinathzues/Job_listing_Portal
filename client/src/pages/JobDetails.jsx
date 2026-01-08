import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
// Import your application actions (we'll build the slice next)
import { applyToJob } from '../features/applications/applicationSlice';
import { getJobById } from '../features/jobs/jobSlice';

const JobDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user } = useSelector((state) => state.auth);
  const { singleJob: job, isLoading } = useSelector((state) => state.jobs);
  const { isLoading: isApplying } = useSelector((state) => state.applications);

  useEffect(() => {
    dispatch(getJobById(id));
  }, [id, dispatch]);

  const onApply = () => {
    if (!user) {
      toast.error("Please login to apply");
      return navigate('/login');
    }
    if (user.role === 'employer') {
      return toast.error("Employers cannot apply for jobs");
    }
    dispatch(applyToJob(id));
  };

  if (isLoading || !job) return <div className="p-20 text-center font-black animate-pulse text-slate-300">DECRYPTING MISSION...</div>;

  return (
    <div className="min-h-screen bg-[#f8fafc] p-6 lg:p-16">
      <div className="max-w-6xl mx-auto">
        
        {/* TOP BAR / NAVIGATION */}
        <button onClick={() => navigate(-1)} className="mb-8 flex items-center gap-2 text-slate-400 font-bold hover:text-emerald-500 transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          BACK TO MARKETPLACE
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* LEFT COLUMN: THE INTEL */}
          <div className="lg:col-span-2 space-y-10">
            <header>
              <div className="flex items-center gap-4 mb-4">
                <span className="px-4 py-1 bg-emerald-500 text-[#0f172a] font-black text-[10px] rounded-full uppercase tracking-widest">
                  {job.jobType}
                </span>
                <span className="text-slate-400 font-bold text-xs uppercase tracking-tighter italic">Posted {new Date(job.createdAt).toLocaleDateString()}</span>
              </div>
              <h1 className="text-6xl font-black text-[#0f172a] tracking-tighter leading-none mb-4 uppercase">
                {job.position}
              </h1>
              <p className="text-2xl font-bold text-emerald-600 tracking-tight">{job.company}</p>
            </header>

            {/* Glass Card: Description */}
            <div className="bg-white/80 backdrop-blur-xl p-10 rounded-[3rem] shadow-2xl shadow-slate-200/50 border border-white">
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-6 flex items-center gap-3">
                <span className="w-8 h-[2px] bg-emerald-500"></span>
                Mission Objective
              </h3>
              <p className="text-slate-600 text-lg leading-relaxed font-medium whitespace-pre-line">
                {job.description}
              </p>
              
              {/* Stack / Tags */}
              <div className="mt-10 pt-10 border-t border-slate-100">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-6">Required Tech Stack</h3>
                <div className="flex flex-wrap gap-3">
                  {job.requirements?.map((req, i) => (
                    <span key={i} className="px-6 py-3 bg-slate-900 text-emerald-400 font-black text-xs rounded-2xl shadow-lg lowercase">
                      #{req}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: THE ACTION */}
          <div className="space-y-8">
            <div className="bg-[#0f172a] p-10 rounded-[3rem] text-white shadow-2xl sticky top-10 border border-slate-800">
              <div className="space-y-8">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-emerald-500 mb-1">Annual Value</p>
                  <p className="text-4xl font-black italic tracking-tighter">${job.salary?.toLocaleString()}<span className="text-sm font-normal text-slate-500 ml-2">/yr</span></p>
                </div>

                <div className="space-y-4">
                   <div className="flex items-center gap-4 text-slate-300 font-bold text-sm">
                      <div className="p-2 bg-slate-800 rounded-lg">📍</div> {job.location}
                   </div>
                   <div className="flex items-center gap-4 text-slate-300 font-bold text-sm">
                      <div className="p-2 bg-slate-800 rounded-lg">🏢</div> Remote / On-Site
                   </div>
                </div>

                <button 
                  onClick={onApply}
                  disabled={isApplying}
                  className="w-full py-6 bg-emerald-500 text-[#0f172a] rounded-2xl font-black uppercase tracking-[0.2em] shadow-xl hover:bg-white transition-all transform active:scale-95 disabled:opacity-50"
                >
                  {isApplying ? "DEPLOYING RESUME..." : "APPLY FOR MISSION"}
                </button>
                
                <p className="text-[9px] text-center text-slate-500 font-medium uppercase tracking-widest">
                   Applying will share your core profile and resume with the employer.
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default JobDetails;