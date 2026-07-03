import React, { useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";
import { getProfile } from "../services/authService";
import NavBar from "../components/NavBar";

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    navigate("/");
  };

  useEffect(() => {
    const token = sessionStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    const fetchProfile = async () => {
      try {
        const response = await getProfile(token);
        setUser(response.data);
      } catch (error) {
        console.error("Profile page fetch error:", error);
        sessionStorage.removeItem("token");
        navigate("/login");
      }
    };

    fetchProfile();
  }, [navigate]);

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white">
        <div className="flex space-x-2 animate-pulse">
          <div className="w-3 h-3 bg-cyan-400 rounded-full"></div>
          <div className="w-3 h-3 bg-cyan-400 rounded-full"></div>
          <div className="w-3 h-3 bg-cyan-400 rounded-full"></div>
        </div>
        <h1 className="mt-4 text-lg font-semibold tracking-wide text-slate-300">Loading profile data...</h1>
      </div>
    );
  }

  // Helper to generate profile initials
  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Top Navigation Bar */}
      <NavBar />

      {/* Main Profile Layout */}
      <main className="max-w-4xl mx-auto p-8 mt-6">
        
        {/* Profile Card Container */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          
          {/* Top Decorative Gradient */}
          <div className="h-40 bg-gradient-to-r from-cyan-600 to-indigo-600 relative"></div>
          
          {/* Main Details Section */}
          <div className="px-8 pb-8 relative">
            
            {/* User Avatar Circle */}
            <div className="absolute -top-16 left-8">
              <div className="w-32 h-32 bg-white p-1.5 rounded-full shadow-md">
                <div className="w-full h-full bg-gradient-to-tr from-cyan-500 to-indigo-600 text-white rounded-full flex items-center justify-center font-bold text-4xl shadow-inner">
                  {getInitials(user.name)}
                </div>
              </div>
            </div>

            {/* Profile Header Details */}
            <div className="pt-20 flex flex-col sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">{user.name}</h2>
                <p className="text-sm font-medium text-cyan-600 mt-1">{user.email}</p>
              </div>
              <span className="mt-4 sm:mt-0 inline-flex items-center px-4 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                Active Member
              </span>
            </div>

            <hr className="my-8 border-slate-200" />

            {/* Info Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              
              {/* Left Column: Database Info */}
              <div className="md:col-span-1 space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">System Identity</h3>
                
                <div>
                  <span className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Account ID</span>
                  <span className="font-mono text-xs text-slate-800 bg-slate-100 px-2 py-1.5 rounded block mt-1 truncate" title={user._id || user.id}>
                    {user._id || user.id || "N/A"}
                  </span>
                </div>

                <div>
                  <span className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Role Assignment</span>
                  <span className="text-sm font-semibold text-slate-700 mt-1 block">Primary Developer</span>
                </div>

                <div>
                  <span className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Account Status</span>
                  <span className="text-sm font-semibold text-emerald-600 mt-1 block flex items-center">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2 animate-pulse"></span> Verified (HTTP 200)
                  </span>
                </div>
              </div>

              {/* Right Column: Identity fields */}
              <div className="md:col-span-2 space-y-6">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Personal Profile Fields</h3>
                
                <div className="space-y-4 max-w-lg">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Full Name</label>
                    <input
                      type="text"
                      value={user.name}
                      disabled
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-medium outline-none cursor-default"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Login Email Address</label>
                    <input
                      type="email"
                      value={user.email}
                      disabled
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-medium outline-none cursor-default"
                    />
                    <p className="text-xxs text-slate-400 mt-1.5">Your email address is your unique identity credential and cannot be altered.</p>
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    onClick={handleLogout}
                    className="inline-flex items-center px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-sm font-semibold transition duration-150 shadow-sm cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              </div>

            </div>

          </div>

        </div>

      </main>
      
      {/* Styles for animation */}
      <style>{`
        .text-xxs {
          font-size: 0.65rem;
        }
      `}</style>
    </div>
  );
};

export default Profile;