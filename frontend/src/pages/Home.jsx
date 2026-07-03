import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import NavBar from "../components/NavBar";
import { getProfile } from "../services/authService";
import {
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Brain,
  Trophy,
  Zap,
} from "lucide-react";

export default function Home() {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = sessionStorage.getItem("token");
    if (token) {
      setIsLoggedIn(true);
      const fetchUserProfile = async () => {
        try {
          const response = await getProfile(token);
          setUser(response.data);
        } catch (error) {
          console.error("Home profile fetch error:", error);
        }
      };
      fetchUserProfile();
    } else {
      setIsLoggedIn(false);
    }
  }, []);

  const handlePrimaryClick = () => {
    if (isLoggedIn) {
      if (user?.role === "candidate") {
        navigate("/browse-jobs");
      } else {
        navigate("/candidates");
      }
    } else {
      navigate("/login");
    }
  };

  const handleSecondaryClick = () => {
    if (isLoggedIn) {
      if (user?.role === "candidate") {
        navigate("/my-applications");
      } else {
        navigate("/job-posting");
      }
    } else {
      navigate("/login");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Dynamic Header */}
      <NavBar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-white via-blue-50 to-indigo-50 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            
            {/* LEFT */}
            <div>
              <span className="inline-block bg-blue-100 text-blue-700 text-sm font-semibold px-4 py-2 rounded-full">
                AI-POWERED RECRUITMENT
              </span>

              <h1 className="mt-8 text-5xl md:text-6xl font-bold leading-tight text-slate-900">
                AI-Powered
                <br />
                <span className="bg-gradient-to-r from-blue-600 to-indigo-500 bg-clip-text text-transparent">
                  Resume Screening
                </span>
                <br />
                for Modern Hiring
              </h1>

              <p className="mt-8 text-lg text-gray-600 leading-8 max-w-xl">
                Automate resume analysis, rank candidates intelligently, detect
                duplicate profiles, and identify the best talent using semantic
                AI matching.
              </p>

              <div className="mt-10 flex flex-wrap gap-5">
                <button 
                  onClick={handlePrimaryClick}
                  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 transition text-white px-8 py-4 rounded-xl font-semibold shadow-lg cursor-pointer"
                >
                  {isLoggedIn 
                    ? (user?.role === "candidate" ? "Browse Jobs" : "Manage Candidates") 
                    : "Try AI Screening"}
                  <ArrowRight size={20} />
                </button>

                <button 
                  onClick={handleSecondaryClick}
                  className="px-8 py-4 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 font-semibold cursor-pointer"
                >
                  {isLoggedIn 
                    ? (user?.role === "candidate" ? "My Applications" : "Job Postings") 
                    : "Login / Register"}
                </button>
              </div>

              <div className="mt-12 flex flex-wrap gap-8">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                    <Sparkles className="text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-bold">95%</h3>
                    <p className="text-gray-500 text-sm">Accuracy Rate</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                    <ShieldCheck className="text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-bold">Fraud</h3>
                    <p className="text-gray-500 text-sm">Detection</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                    <Zap className="text-purple-600" />
                  </div>
                  <div>
                    <h3 className="font-bold">Instant</h3>
                    <p className="text-gray-500 text-sm">Results</p>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT */}
            <div>
              <div className="bg-white rounded-3xl shadow-2xl p-8 border border-gray-100">
                <h2 className="text-2xl font-bold mb-8">
                  Why Choose ResumeAI?
                </h2>

                <div className="space-y-8">
                  <div className="flex gap-5">
                    <div className="w-14 h-14 rounded-xl bg-blue-100 flex items-center justify-center">
                      <Brain className="text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">
                        AI Resume Analysis
                      </h3>
                      <p className="text-gray-500 mt-1">
                        Understands skills, projects and experience beyond simple
                        keyword matching.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-5">
                    <div className="w-14 h-14 rounded-xl bg-green-100 flex items-center justify-center">
                      <ShieldCheck className="text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">
                        Fraud Detection
                      </h3>
                      <p className="text-gray-500 mt-1">
                        Detect duplicate resumes and suspicious experience claims.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-5">
                    <div className="w-14 h-14 rounded-xl bg-purple-100 flex items-center justify-center">
                      <Trophy className="text-purple-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">
                        Smart Candidate Ranking
                      </h3>
                      <p className="text-gray-500 mt-1">
                        Rank applicants using semantic similarity between resumes
                        and job descriptions.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-5">
                    <div className="w-14 h-14 rounded-xl bg-yellow-100 flex items-center justify-center">
                      <Zap className="text-yellow-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">
                        Faster Hiring
                      </h3>
                      <p className="text-gray-500 mt-1">
                        Reduce manual screening time and shortlist top candidates
                        instantly.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}
