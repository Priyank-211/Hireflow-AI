import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, XCircle, AlertCircle, Award, BookOpen, Layers, MessageSquare, ShieldCheck, RefreshCw } from 'lucide-react';
import NavBar from '../components/NavBar';
import { getApplicationDetails, retryApplicationScreening } from '../services/applicationService';

const AIReport = () => {
  const { id } = useParams();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [retrying, setRetrying] = useState(false);

  const fetchDetails = async () => {
    try {
      setLoading(true);
      const response = await getApplicationDetails(id);
      setApplication(response.data);
    } catch (error) {
      console.error("Error fetching application details:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const handleRetry = async () => {
    try {
      setRetrying(true);
      await retryApplicationScreening(id);
      alert("AI screening has been restarted. You will be redirected back to the candidates list.");
      window.location.href = "/candidates";
    } catch (error) {
      console.error("Retry screening failed:", error);
      alert("Failed to restart AI screening.");
      setRetrying(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
        <NavBar />
        <div className="flex-1 flex flex-col items-center justify-center p-6">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-slate-500 font-semibold animate-pulse">Loading AI Report details...</p>
        </div>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
        <NavBar />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto">
          <AlertCircle className="text-rose-500 mb-4" size={48} />
          <h2 className="text-xl font-bold text-slate-800">Report Not Found</h2>
          <p className="text-slate-500 mt-2">The application record could not be loaded. It may have been deleted.</p>
          <Link to="/candidates" className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-xl font-semibold shadow hover:bg-blue-700 transition">
            Back to Candidates
          </Link>
        </div>
      </div>
    );
  }

  const { analysis, candidate, job, matchScore, status, createdAt } = application;

  // Fallback if AI analysis isn't populated or failed
  if (!analysis) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
        <NavBar />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-lg mx-auto">
          <AlertCircle className="text-amber-500 mb-4" size={48} />
          <h2 className="text-xl font-bold text-slate-800">No AI Screening Report Available</h2>
          <p className="text-slate-500 mt-2">
            This application is currently in state <strong className="text-slate-700 uppercase">"{status}"</strong>. 
            The AI screening analysis has not run, is pending, or failed.
          </p>
          <div className="mt-8 flex gap-4 justify-center">
            <Link to="/candidates" className="px-6 py-2.5 border border-slate-200 hover:bg-slate-100 font-semibold rounded-xl text-sm transition">
              Back to Candidates
            </Link>
            <button
              onClick={handleRetry}
              disabled={retrying}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold rounded-xl text-sm shadow flex items-center gap-2 cursor-pointer transition"
            >
              {retrying ? (
                <RefreshCw className="animate-spin" size={16} />
              ) : (
                <RefreshCw size={16} />
              )}
              {retrying ? "Restarting..." : "Start Screening Now"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Parse score value (remove % if present)
  const scoreVal = parseInt(matchScore) || analysis.matchScore || 0;

  // Circular progress dimensions
  const radius = 70;
  const stroke = 12;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (scoreVal / 100) * circumference;

  // Dynamic progress colors
  const getProgressColor = (score) => {
    if (score >= 85) return 'stroke-emerald-500';
    if (score >= 70) return 'stroke-blue-500';
    return 'stroke-rose-500';
  };

  const getBadgeColor = (appStatus) => {
    switch (appStatus) {
      case 'Shortlisted':
        return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      case 'Review':
        return 'text-amber-700 bg-amber-50 border-amber-200';
      case 'Rejected':
        return 'text-rose-700 bg-rose-50 border-rose-200';
      default:
        return 'text-slate-700 bg-slate-50 border-slate-200';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-12">
      <NavBar />

      <main className="max-w-6xl mx-auto p-6 md:p-8">
        
        {/* Navigation & Actions */}
        <div className="flex items-center justify-between mb-8">
          <Link to="/candidates" className="flex items-center gap-2 text-slate-500 hover:text-slate-800 font-semibold transition">
            <ArrowLeft size={18} />
            Back to Candidates
          </Link>

          <button
            onClick={handleRetry}
            disabled={retrying}
            className="flex items-center gap-2 px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 disabled:bg-slate-50 text-slate-700 font-bold rounded-xl text-sm shadow-sm transition cursor-pointer"
          >
            <RefreshCw className={retrying ? "animate-spin" : ""} size={16} />
            {retrying ? "Restarting..." : "Re-Run Screening"}
          </button>
        </div>

        {/* Header Block */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-8">
          <div className="space-y-2">
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${getBadgeColor(status)}`}>
              {status}
            </span>
            <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">{candidate?.name}</h1>
            <p className="text-slate-500 font-medium">
              Applied for <strong className="text-slate-700">{job?.title}</strong> ({job?.department})
            </p>
          </div>
          
          <div className="text-left md:text-right text-xs text-slate-400 font-medium">
            <p>Application ID: {id}</p>
            <p className="mt-1">Applied: {new Date(createdAt).toLocaleDateString()}</p>
            {application.analysisDate && (
              <p className="mt-0.5">Screened: {new Date(application.analysisDate).toLocaleTimeString()}</p>
            )}
          </div>
        </div>

        {/* Circular Progress & KPI Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          
          {/* Circular Match Score Indicator */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center">
            <h3 className="font-extrabold text-sm text-slate-400 uppercase tracking-wider mb-6">AI Match Score</h3>
            
            <div className="relative flex items-center justify-center mb-4">
              <svg className="w-40 h-40 transform -rotate-90">
                {/* Background Ring */}
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  className="stroke-slate-100"
                  strokeWidth={stroke}
                  fill="transparent"
                />
                {/* Progress Ring */}
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  className={`transition-all duration-500 ${getProgressColor(scoreVal)}`}
                  strokeWidth={stroke}
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>
              {/* Center Text */}
              <div className="absolute text-center">
                <span className="text-3xl font-black text-slate-800">{scoreVal}%</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mt-0.5">Match</span>
              </div>
            </div>

            <p className="text-xs text-slate-400 font-semibold max-w-[200px] mt-2">
              Calculated based on skills matching, experience level, and project overlap.
            </p>
          </div>

          {/* AI Summary Block */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm md:col-span-2 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-2 font-extrabold text-sm text-slate-400 uppercase tracking-wider">
                <MessageSquare size={16} />
                <span>AI Screening Summary</span>
              </div>
              <p className="text-slate-600 text-sm leading-relaxed">
                {analysis.summary}
              </p>
            </div>
            
            <div className="border-t border-slate-100 pt-4 mt-6 bg-slate-50 -mx-6 -mb-6 p-6 rounded-b-2xl border-t">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                <ShieldCheck className="text-blue-500" size={16} />
                <span>Final Recommendation</span>
              </div>
              <p className="text-slate-800 text-sm font-semibold leading-relaxed">
                {analysis.recommendation}
              </p>
            </div>
          </div>

        </div>

        {/* Skills Comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* Matching Skills */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-sm font-extrabold text-emerald-600 uppercase tracking-wider">
              <CheckCircle2 size={18} />
              <span>Matching Skills ({analysis.matchingSkills?.length || 0})</span>
            </div>
            {analysis.matchingSkills && analysis.matchingSkills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {analysis.matchingSkills.map((skill, idx) => (
                  <span key={idx} className="px-3 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-100">
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 font-medium">No matching skills identified.</p>
            )}
          </div>

          {/* Missing Skills */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-sm font-extrabold text-rose-600 uppercase tracking-wider">
              <XCircle size={18} />
              <span>Missing Skills ({analysis.missingSkills?.length || 0})</span>
            </div>
            {analysis.missingSkills && analysis.missingSkills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {analysis.missingSkills.map((skill, idx) => (
                  <span key={idx} className="px-3 py-1 rounded-lg bg-rose-50 text-rose-700 text-xs font-bold border border-rose-100">
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 font-medium">No missing key requirements identified.</p>
            )}
          </div>
        </div>

        {/* Strengths & Weaknesses */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* Strengths */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-extrabold text-sm text-slate-400 uppercase tracking-wider">Core Strengths</h3>
            {analysis.strengths && analysis.strengths.length > 0 ? (
              <ul className="space-y-2">
                {analysis.strengths.map((str, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-slate-600 text-sm leading-relaxed">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0"></span>
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-400 font-medium">No particular strengths highlighted.</p>
            )}
          </div>

          {/* Weaknesses */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-extrabold text-sm text-slate-400 uppercase tracking-wider">Gaps / Weaknesses</h3>
            {analysis.weaknesses && analysis.weaknesses.length > 0 ? (
              <ul className="space-y-2">
                {analysis.weaknesses.map((weak, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-slate-600 text-sm leading-relaxed">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-400 mt-2 shrink-0"></span>
                    <span>{weak}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-400 font-medium">No critical weaknesses highlighted.</p>
            )}
          </div>
        </div>

        {/* Sectional Evaluations */}
        <div className="space-y-6">
          <h3 className="font-extrabold text-sm text-slate-400 uppercase tracking-wider mt-12 mb-4">Detailed Section Evaluations</h3>

          {/* Experience Evaluation */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex gap-4">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Award size={20} />
            </div>
            <div>
              <h4 className="font-bold text-slate-800 text-base">Professional Experience</h4>
              <p className="text-slate-600 text-sm mt-1.5 leading-relaxed">
                {analysis.experience}
              </p>
            </div>
          </div>

          {/* Education Evaluation */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex gap-4">
            <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
              <BookOpen size={20} />
            </div>
            <div>
              <h4 className="font-bold text-slate-800 text-base">Academic Background</h4>
              <p className="text-slate-600 text-sm mt-1.5 leading-relaxed">
                {analysis.education}
              </p>
            </div>
          </div>

          {/* Projects Evaluation */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex gap-4">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Layers size={20} />
            </div>
            <div>
              <h4 className="font-bold text-slate-800 text-base">Projects & Contributions</h4>
              <p className="text-slate-600 text-sm mt-1.5 leading-relaxed">
                {analysis.projects}
              </p>
            </div>
          </div>
        </div>

      </main>
    </div>
  );
};

export default AIReport;
