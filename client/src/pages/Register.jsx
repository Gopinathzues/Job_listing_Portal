import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("seeker");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    if (!name.trim()) {
      alert("Please enter your name/company name.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:5000/api/auth/register",
        { name, email, password, role }
      );

      if (response.status === 201) {
        alert("Registration successful! You can now log in.");
        navigate("/login");
      }
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        "Registration failed. Please try again.";
      alert(message);
    } finally {
      setIsLoading(false);
    }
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
          to="/login"
          className="text-[#2563EB] hover:text-[#1d4ed8] text-sm font-semibold transition-colors"
        >
          Sign In
        </Link>
      </header>

      <main className="max-w-7xl mx-auto p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* LEFT: HERO CONTENT */}
          <div className="space-y-8">
            <div>
              <h1 className="text-5xl lg:text-6xl font-black leading-tight mb-6">
                Join the Future <br />
                <span className="text-[#2563EB]">of Work.</span>
              </h1>
              <p className="text-xl text-slate-600 max-w-lg leading-relaxed">
                Create your professional profile and unlock thousands of high-impact opportunities 
                across innovative companies worldwide.
              </p>
            </div>

            {/* Stats */}
            <div className="flex gap-12">
              <div>
                <p className="text-4xl font-bold text-slate-800">12k+</p>
                <p className="text-sm font-medium text-slate-500 uppercase tracking-wide">Members</p>
              </div>
              <div>
                <p className="text-4xl font-bold text-slate-800">500+</p>
                <p className="text-sm font-medium text-slate-500 uppercase tracking-wide">Companies</p>
              </div>
            </div>
          </div>

          {/* RIGHT: REGISTRATION FORM */}
          <div className="lg:max-w-md mx-auto lg:mx-0">
            <div className="bg-white p-10 rounded-2xl border border-slate-200 shadow-xl hover:shadow-2xl transition-all">
              <h2 className="text-3xl font-bold text-slate-800 mb-2">Create Account</h2>
              <p className="text-slate-500 text-lg mb-8 font-medium">Get started in 60 seconds</p>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wide">
                    Full Name / Company
                  </label>
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-[#2563EB]/10 focus:border-[#2563EB] transition-all outline-none text-lg font-medium placeholder-slate-400 disabled:opacity-50"
                    placeholder="John Doe or Acme Corp"
                    required 
                    disabled={isLoading}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wide">
                    Email Address
                  </label>
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-[#2563EB]/10 focus:border-[#2563EB] transition-all outline-none text-lg font-medium placeholder-slate-400 disabled:opacity-50"
                    placeholder="name@company.com"
                    required 
                    disabled={isLoading}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wide">
                      Password
                    </label>
                    <input 
                      type="password" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-[#2563EB]/10 focus:border-[#2563EB] transition-all outline-none text-lg font-medium placeholder-slate-400 disabled:opacity-50"
                      placeholder="••••••••"
                      required 
                      disabled={isLoading}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wide">
                      Confirm Password
                    </label>
                    <input 
                      type="password" 
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-[#2563EB]/10 focus:border-[#2563EB] transition-all outline-none text-lg font-medium placeholder-slate-400 disabled:opacity-50"
                      placeholder="••••••••"
                      required 
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wide">
                    Account Type
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-[#2563EB]/10 focus:border-[#2563EB] transition-all outline-none text-lg font-semibold text-slate-800 disabled:opacity-50"
                    disabled={isLoading}
                  >
                    <option value="seeker">Job Seeker (Individual)</option>
                    <option value="employer">Employer (Company)</option>
                  </select>
                </div>

                {password && password !== confirmPassword && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm p-4 rounded-xl">
                    Passwords do not match
                  </div>
                )}

                <button 
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-5 bg-[#2563EB] hover:bg-[#1d4ed8] text-white rounded-2xl font-bold text-lg uppercase tracking-wide shadow-lg hover:shadow-xl transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                  {isLoading ? (
                    <>
                      <svg className="animate-spin -ml-1 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Creating Account...
                    </>
                  ) : (
                    "Create Account"
                  )}
                </button>
              </form>

              <div className="mt-8 pt-6 border-t border-slate-100 text-center">
                <p className="text-sm text-slate-600">
                  Already have an account?{" "}
                  <Link 
                    to="/login" 
                    className="font-semibold text-[#2563EB] hover:text-[#1d4ed8] transition-colors"
                  >
                    Sign In
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* FEATURES SECTION */}
        <section className="mt-24">
          <div className="text-center mb-20">
            <p className="text-[#2563EB] font-bold uppercase tracking-widest text-sm mb-4">What You'll Get</p>
            <h2 className="text-4xl font-black text-slate-800 mb-4">Professional Platform</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {[
              { title: "Smart Matching", desc: "AI-powered candidate matching based on skills and experience.", icon: "⚡" },
              { title: "Instant Access", desc: "Apply to jobs or post openings within seconds of signup.", icon: "🎯" },
              { title: "Real-time Analytics", desc: "Track applications and hiring metrics instantly.", icon: "📊" }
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

export default Register;
