import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getJobs } from '../features/jobs/jobSlice';
import JobCard from './JobCard';

const JobFeed = () => {
  const dispatch = useDispatch();
  const { jobs, isLoading } = useSelector((state) => state.jobs);

  useEffect(() => {
    dispatch(getJobs());
  }, [dispatch]);

  if (isLoading) return <div className="text-center p-20 font-black text-slate-300 animate-pulse">SYNCHRONIZING FEED...</div>;

  return (
    <div className="min-h-screen bg-[#f8fafc] p-6 lg:p-16">
      <div className="max-w-7xl mx-auto">
        
        {/* Feed Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div>
            <span className="text-emerald-500 font-black tracking-[0.4em] uppercase text-[10px]">Marketplace</span>
            <h2 className="text-6xl font-black text-[#0f172a] tracking-tighter mt-2">
              Available <span className="text-emerald-500 text-outline">Missions</span>
            </h2>
          </div>
          <div className="bg-white p-2 rounded-2xl shadow-inner border border-slate-100 flex items-center">
            <span className="px-4 text-xs font-black text-slate-400 uppercase">Live Openings: {jobs.length}</span>
          </div>
        </div>

        {/* The Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-10">
          {jobs.length > 0 ? (
            jobs.map((job) => <JobCard key={job._id} job={job} />)
          ) : (
            <div className="col-span-full py-20 text-center bg-white/50 rounded-[3rem] border-2 border-dashed border-slate-200">
              <p className="text-slate-400 font-bold uppercase tracking-widest">No missions deployed yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobFeed;