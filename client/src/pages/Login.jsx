import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { loginUser, reset } from "../features/auth/authSlice";
import { toast } from "react-toastify";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user, isLoading, isError, isSuccess, message } = useSelector((state) => state.auth);

  useEffect(() => {
    if (isSuccess && user) {
      toast.success("Identity Verified");
      navigate("/dashboard");
      dispatch(reset());
    }
    if (isError && message) {
      toast.error(message);
      dispatch(reset());
    }
  }, [isSuccess, isError, user, message, navigate, dispatch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(loginUser({ email, password }));
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] font-sans text-[#111827]">
      {/* TOP NAV BAR */}
      <header className="bg-white border-b border-slate-200 px-8 py-6 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#2563EB] rounded-xl flex items-center justify-center">
            <span className="text-white font-black text-xl">C</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
            CORE<span className="text-[#2563EB]">HIRE</span>
          </h1>
        </div>
        <Link 
          to="/register"
          className="text-[#2563EB] hover:text-[#1d4ed8] text-sm font-semibold transition-colors"
        >
          Create Account
        </Link>
      </header>

      <main className="max-w-7xl mx-auto p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* LEFT: HERO CONTENT */}
          <div className="space-y-8">
            <div>
              <h1 className="text-5xl lg:text-6xl font-black leading-tight mb-6">
                Smart Hiring. <br />
                <span className="text-[#2563EB]">Zero Friction.</span>
              </h1>
              <p className="text-xl text-slate-600 max-w-lg leading-relaxed">
                The intelligent operating system for recruitment teams. Post jobs, track applicants, 
                and secure top talent in one unified workspace.
              </p>
            </div>

            {/* Stats */}
            <div className="flex gap-12">
              <div>
                <p className="text-4xl font-bold text-slate-800">12k+</p>
                <p className="text-sm font-medium text-slate-500 uppercase tracking-wide">Active Jobs</p>
              </div>
              <div>
                <p className="text-4xl font-bold text-slate-800">98%</p>
                <p className="text-sm font-medium text-slate-500 uppercase tracking-wide">Hire Rate</p>
              </div>
            </div>
          </div>

          {/* RIGHT: LOGIN FORM */}
          <div className="lg:max-w-md mx-auto lg:mx-0">
            <div className="bg-white p-10 rounded-2xl border border-slate-200 shadow-xl hover:shadow-2xl transition-all">
              <h2 className="text-3xl font-bold text-slate-800 mb-2">Welcome Back</h2>
              <p className="text-slate-500 text-lg mb-8 font-medium">Sign in to your employer account</p>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2 uppercase tracking-wide">
                    Email Address
                  </label>
                  <input 
                    type="email" 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-[#2563EB]/10 focus:border-[#2563EB] transition-all outline-none text-lg font-medium placeholder-slate-400"
                    placeholder="admin@corehire.com" 
                    required 
                    disabled={isLoading}
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-sm font-semibold text-slate-700 uppercase tracking-wide">
                      Password
                    </label>
                    <Link 
                      to="#" 
                      className="text-xs font-bold text-[#2563EB] hover:text-[#1d4ed8] transition-colors"
                    >
                      Forgot Password?
                    </Link>
                  </div>
                  <input 
                    type="password" 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-[#2563EB]/10 focus:border-[#2563EB] transition-all outline-none text-lg font-medium placeholder-slate-400"
                    placeholder="••••••••" 
                    required 
                    disabled={isLoading}
                  />
                </div>

                {isError && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm p-4 rounded-xl">
                    {message || "Login failed. Please check your credentials."}
                  </div>
                )}

                <button 
                  type="submit" 
                  disabled={isLoading}
                  className="w-full py-5 bg-[#2563EB] hover:bg-[#1d4ed8] text-white rounded-2xl font-bold text-lg uppercase tracking-wide shadow-lg hover:shadow-xl transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Verifying...
                    </span>
                  ) : (
                    "Sign In"
                  )}
                </button>
              </form>

              <div className="mt-8 pt-6 border-t border-slate-100 text-center">
                <p className="text-sm text-slate-600">
                  New to CoreHire?{" "}
                  <Link 
                    to="/register" 
                    className="font-semibold text-[#2563EB] hover:text-[#1d4ed8] transition-colors"
                  >
                    Create Account
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* FEATURES SECTION */}
        <section className="mt-24">
          <div className="text-center mb-20">
            <p className="text-[#2563EB] font-bold uppercase tracking-widest text-sm mb-4">Platform Capabilities</p>
            <h2 className="text-4xl font-black text-slate-800 mb-4">Enterprise Features</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {[
              { title: "Smart Matching", desc: "AI prioritizes candidates based on technical stack matches automatically.", icon: "⚡" },
              { title: "One-Click Posting", desc: "Distribute job listings across multiple channels instantly.", icon: "🎯" },
              { title: "Advanced Analytics", desc: "Real-time pipeline health and time-to-hire tracking.", icon: "📊" }
            ].map((feature, i) => (
              <div key={i} className="group p-8 rounded-2xl bg-white border border-slate-200 hover:border-[#2563EB] hover:shadow-xl transition-all cursor-pointer">
                <div className="text-4xl mb-6 group-hover:scale-110 transition-transform">{feature.icon}</div>
                <h4 className="text-2xl font-bold text-slate-800 mb-4 group-hover:text-[#2563EB] transition-colors">{feature.title}</h4>
                <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="mt-24 bg-slate-900 text-white border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-8 py-12">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#2563EB] rounded-xl flex items-center justify-center">
                <span className="text-white font-black text-xl">C</span>
              </div>
              <h3 className="text-xl font-bold tracking-tight">CORE<span className="text-[#2563EB]">HIRE</span></h3>
            </div>
            <div className="flex gap-8 text-sm font-medium text-slate-400">
              <a href="#" className="hover:text-white transition-colors">Privacy</a>
              <a href="#" className="hover:text-white transition-colors">Terms</a>
              <a href="#" className="hover:text-white transition-colors">Support</a>
            </div>
          </div>
          <div className="border-t border-slate-800 mt-8 pt-8 text-xs text-slate-500 text-center">
            © 2026 CoreHire Professional. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Login;
