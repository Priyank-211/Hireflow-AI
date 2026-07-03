import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import NavBar from '../components/NavBar';
import { Search, FileText, CheckCircle, Clock, Calendar, Video, MapPin, X, AlertCircle, Sparkles, Send } from 'lucide-react';
import { getRecruiterApplications, retryApplicationScreening } from '../services/applicationService';
import { scheduleInterview } from '../services/interviewService';

const Candidates = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  // Scheduling Modal State
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [schedulingApp, setSchedulingApp] = useState(null);
  const [interviewDate, setInterviewDate] = useState('');
  const [interviewTime, setInterviewTime] = useState('');
  const [interviewMode, setInterviewMode] = useState('Online');
  const [meetingLink, setMeetingLink] = useState('');
  const [officeAddress, setOfficeAddress] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  // Details Modal State
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [viewingApp, setViewingApp] = useState(null);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        setLoading(true);
        const response = await getRecruiterApplications();
        setApplications(response.data);
      } catch (error) {
        console.error("Error fetching recruiter applications:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchApplications();
  }, []);

  const filteredCandidates = applications.filter(app => {
    const candidateName = app.candidate?.name || "";
    const jobTitle = app.job?.title || "";
    return candidateName.toLowerCase().includes(searchTerm.toLowerCase()) || 
           jobTitle.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const handleRetry = async (applicationId) => {
    try {
      setApplications(apps => apps.map(app => 
        app._id === applicationId 
          ? { ...app, status: 'Screening', matchScore: 'In Review' }
          : app
      ));
      await retryApplicationScreening(applicationId);
      alert("AI screening has been restarted. It takes 5-10 seconds. We will automatically fetch the results.");
      
      setTimeout(async () => {
        try {
          const response = await getRecruiterApplications();
          setApplications(response.data);
        } catch (e) {
          console.error(e);
        }
      }, 8000);
    } catch (error) {
      console.error("Retry screening error:", error);
      alert("Failed to restart AI screening.");
      const response = await getRecruiterApplications();
      setApplications(response.data);
    }
  };

  const openScheduleModal = (app) => {
    setSchedulingApp(app);
    setInterviewDate('');
    setInterviewTime('');
    setInterviewMode('Online');
    setMeetingLink('');
    setOfficeAddress('');
    setAdditionalNotes('');
    setModalError('');
    setIsScheduleOpen(true);
  };

  const openDetailsModal = (app) => {
    setViewingApp(app);
    setIsDetailsOpen(true);
  };

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    setModalError('');

    // Input Validation
    if (!interviewDate || !interviewTime) {
      setModalError('Please select both date and time.');
      return;
    }
    if (interviewMode === 'Online' && !meetingLink) {
      setModalError('Please enter a meeting link for Online mode.');
      return;
    }
    if (interviewMode === 'Offline' && !officeAddress) {
      setModalError('Please enter an office address for Offline mode.');
      return;
    }

    try {
      setSubmitting(true);
      const response = await scheduleInterview({
        applicationId: schedulingApp._id,
        date: interviewDate,
        time: interviewTime,
        mode: interviewMode,
        meetingLink: interviewMode === 'Online' ? meetingLink : undefined,
        officeAddress: interviewMode === 'Offline' ? officeAddress : undefined,
        notes: additionalNotes,
      });

      // Update state locally
      setApplications(apps => apps.map(app => 
        app._id === schedulingApp._id 
          ? { 
              ...app, 
              status: 'Interview Scheduled', 
              interview: response.data.application.interview 
            }
          : app
      ));

      setIsScheduleOpen(false);
      alert('Interview scheduled and email invitation sent successfully!');
    } catch (error) {
      console.error('Scheduling error:', error);
      const errorMsg = error.response?.data?.message || 'Email sending failed. Please try again.';
      setModalError(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Screening':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-ping"></span>
            Screening...
          </span>
        );
      case 'Analysis Failed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            Failed
          </span>
        );
      case 'Shortlisted':
        return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"><CheckCircle size={12} /> Shortlisted</span>;
      case 'Interview Scheduled':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
            <Calendar size={12} /> Interview Scheduled
          </span>
        );
      case 'Review':
        return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200"><Clock size={12} /> Review</span>;
      case 'Rejected':
        return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-500 border border-slate-200"><Clock size={12} /> Rejected</span>;
      case 'Applied':
        return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-50 text-slate-600 border border-slate-200">Applied</span>;
      default:
        return <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">{status}</span>;
    }
  };

  const getScoreColor = (score) => {
    if (!score || score === 'In Review') return 'text-slate-600 bg-slate-50 border-slate-100';
    if (score === 'Failed') return 'text-rose-600 bg-rose-50 border-rose-100';
    const val = parseInt(score);
    if (isNaN(val)) return 'text-slate-600 bg-slate-50 border-slate-100';
    if (val >= 95) return 'text-emerald-700 bg-emerald-100/70 border-emerald-200';
    if (val >= 85) return 'text-emerald-600 bg-emerald-50 border-emerald-100';
    if (val >= 70) return 'text-blue-600 bg-blue-50 border-blue-100';
    return 'text-rose-600 bg-rose-50 border-rose-100';
  };

  const handleResumeClick = (e, app) => {
    const url = app.resumeUrl || (app.resumePath ? `http://localhost:5000/${app.resumePath}` : null);
    if (!url) {
      e.preventDefault();
      alert("This candidate applied before Cloudinary/disk storage was enabled, so no PDF file is available for them.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <NavBar />
      
      <main className="max-w-6xl mx-auto p-6 md:p-8">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Candidates</h1>
            <p className="text-slate-500 mt-1">Review applicant profiles, resumes, and AI match scores.</p>
          </div>

          <div className="relative max-w-xs w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search candidate or role..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-200 bg-white rounded-xl outline-none focus:border-blue-500 text-sm shadow-sm"
            />
          </div>
        </div>

        {/* Candidates Table Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-fade-in">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-slate-600 text-xs font-semibold uppercase tracking-wider">
                  <th className="py-4 px-6">Name</th>
                  <th className="py-4 px-6">Applied For</th>
                  <th className="py-4 px-6">AI Match Score</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6">Date</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan="6" className="py-12 text-center text-slate-400 font-medium">Loading applicant details...</td>
                  </tr>
                ) : filteredCandidates.map((c) => {
                  const candidateName = c.candidate?.name || "Unknown Candidate";
                  const jobTitle = c.job?.title || "Unknown Position";
                  const dateApplied = new Date(c.createdAt).toISOString().split('T')[0];

                  return (
                    <tr key={c._id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                            {candidateName.charAt(0)}
                          </div>
                          <div>
                            <span className="font-bold text-slate-800 block">{candidateName}</span>
                            <span className="text-xs text-slate-400 block">{c.candidate?.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6 font-medium text-slate-600">{jobTitle}</td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center px-2.5 py-1 border rounded-lg text-sm font-bold ${getScoreColor(c.matchScore)}`}>
                          {c.matchScore}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <div>
                          {getStatusBadge(c.status)}
                          {c.status === "Interview Scheduled" && c.interview && (
                            <div className="mt-2 text-xs text-slate-500 space-y-0.5 bg-slate-50 border border-slate-100 p-2 rounded-lg max-w-[180px]">
                              <div className="flex items-center gap-1 text-slate-600 font-medium">
                                <Calendar size={11} className="text-slate-400" />
                                <span>{c.interview.date}</span>
                              </div>
                              <div className="flex items-center gap-1 text-slate-600 font-medium">
                                <Clock size={11} className="text-slate-400" />
                                <span>{c.interview.time}</span>
                              </div>
                              <div className="flex items-center gap-1 text-emerald-600 font-bold mt-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                <span>Mail Sent ✓</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6 text-sm text-slate-500">{dateApplied}</td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex justify-end items-center gap-4">
                          <a 
                            href={c.resumeUrl || (c.resumePath ? `http://localhost:5000/${c.resumePath}` : '#')}
                            target={c.resumeUrl || c.resumePath ? "_blank" : "_self"}
                            rel="noopener noreferrer"
                            onClick={(e) => handleResumeClick(e, c)}
                            className="flex items-center gap-1 text-sm font-semibold text-slate-600 hover:text-blue-600 cursor-pointer"
                            title="View candidate resume PDF"
                          >
                            <FileText size={16} /> Resume
                          </a>

                          {c.status === "Analysis Failed" && (
                            <button
                              onClick={() => handleRetry(c._id)}
                              className="text-sm font-bold text-amber-600 hover:text-amber-700 cursor-pointer"
                            >
                              Retry AI
                            </button>
                          )}

                          {c.status !== "Screening" && c.status !== "Analysis Failed" && c.analysis && (
                            <Link
                              to={`/ai-report/${c._id}`}
                              className="text-sm font-bold text-blue-600 hover:text-blue-700 cursor-pointer"
                            >
                              View AI Report
                            </Link>
                          )}

                          {c.status === "Shortlisted" && (
                            <button
                              onClick={() => openScheduleModal(c)}
                              className="text-sm font-bold text-indigo-600 hover:text-indigo-700 cursor-pointer bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition"
                            >
                              Schedule Interview
                            </button>
                          )}

                          {c.status === "Interview Scheduled" && (
                            <button
                              onClick={() => openDetailsModal(c)}
                              className="text-sm font-bold text-indigo-700 hover:text-indigo-800 cursor-pointer bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition border border-indigo-200"
                            >
                              View Interview Details
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {!loading && filteredCandidates.length === 0 && (
                  <tr>
                    <td colSpan="6" className="py-12 text-center text-slate-400 font-medium">No candidates have applied to your jobs yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Schedule Interview Modal */}
        {isScheduleOpen && schedulingApp && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden animate-scale-up">
              
              {/* Modal Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
                    <Calendar size={18} />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-800 text-base">Schedule Interview</h3>
                    <p className="text-xs text-slate-400 mt-0.5">Inviting {schedulingApp.candidate?.name}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsScheduleOpen(false)}
                  className="text-slate-400 hover:text-slate-600 rounded-lg p-1 transition"
                  disabled={submitting}
                >
                  <X size={18} />
                </button>
              </div>

              {/* Modal Body */}
              <form onSubmit={handleScheduleSubmit}>
                <div className="p-6 space-y-4">
                  {modalError && (
                    <div className="flex items-start gap-2.5 p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm font-medium">
                      <AlertCircle size={18} className="shrink-0 mt-0.5" />
                      <span>{modalError}</span>
                    </div>
                  )}

                  {/* Date & Time Row */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Interview Date *</label>
                      <input 
                        type="date"
                        required
                        value={interviewDate}
                        onChange={(e) => setInterviewDate(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm bg-white shadow-sm"
                        disabled={submitting}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Interview Time *</label>
                      <input 
                        type="time"
                        required
                        value={interviewTime}
                        onChange={(e) => setInterviewTime(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm bg-white shadow-sm"
                        disabled={submitting}
                      />
                    </div>
                  </div>

                  {/* Mode Selector */}
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Interview Mode *</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setInterviewMode('Online')}
                        className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border text-sm font-semibold transition ${
                          interviewMode === 'Online'
                            ? 'bg-indigo-50 border-indigo-200 text-indigo-700 shadow-sm'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                        disabled={submitting}
                      >
                        <Video size={16} />
                        Online
                      </button>
                      <button
                        type="button"
                        onClick={() => setInterviewMode('Offline')}
                        className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border text-sm font-semibold transition ${
                          interviewMode === 'Offline'
                            ? 'bg-indigo-50 border-indigo-200 text-indigo-700 shadow-sm'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                        disabled={submitting}
                      >
                        <MapPin size={16} />
                        Offline
                      </button>
                    </div>
                  </div>

                  {/* Meeting Link or Office Address */}
                  {interviewMode === 'Online' ? (
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Meeting Link *</label>
                      <div className="relative">
                        <Video className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <input 
                          type="url"
                          placeholder="e.g. https://meet.google.com/abc-defg-hij"
                          required
                          value={meetingLink}
                          onChange={(e) => setMeetingLink(e.target.value)}
                          className="w-full pl-10 pr-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm bg-white shadow-sm"
                          disabled={submitting}
                        />
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Office Address *</label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <input 
                          type="text"
                          placeholder="e.g. 123 Tech Avenue, Building 4B, 3rd Floor"
                          required
                          value={officeAddress}
                          onChange={(e) => setOfficeAddress(e.target.value)}
                          className="w-full pl-10 pr-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm bg-white shadow-sm"
                          disabled={submitting}
                        />
                      </div>
                    </div>
                  )}

                  {/* Additional Notes */}
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Additional Notes (Optional)</label>
                    <textarea 
                      placeholder="Enter preparation instructions, interviewers, or documentation requirements..."
                      value={additionalNotes}
                      onChange={(e) => setAdditionalNotes(e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm bg-white shadow-sm resize-none"
                      disabled={submitting}
                    />
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50">
                  <button
                    type="button"
                    onClick={() => setIsScheduleOpen(false)}
                    className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-semibold text-sm rounded-xl transition cursor-pointer"
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl shadow-md transition cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                        Sending Mail...
                      </>
                    ) : (
                      <>
                        <Send size={15} />
                        Schedule & Send
                      </>
                    )}
                  </button>
                </div>
              </form>

            </div>
          </div>
        )}

        {/* View Interview Details Modal */}
        {isDetailsOpen && viewingApp && viewingApp.interview && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden animate-scale-up">
              
              {/* Modal Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
                    <Calendar size={18} />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-800 text-base">Interview Details</h3>
                    <p className="text-xs text-slate-400 mt-0.5">Candidate: {viewingApp.candidate?.name}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsDetailsOpen(false)}
                  className="text-slate-400 hover:text-slate-600 rounded-lg p-1 transition"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-4">
                
                {/* Header Info */}
                <div className="bg-indigo-50/50 rounded-xl p-3.5 border border-indigo-100/50">
                  <div className="text-xs text-indigo-600 font-bold uppercase tracking-wider">Position</div>
                  <div className="text-slate-800 font-bold mt-0.5">{viewingApp.job?.title || 'Unknown position'}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{viewingApp.job?.department} &bull; {viewingApp.job?.location}</div>
                </div>

                <div className="space-y-3.5">
                  <div className="flex items-start gap-3">
                    <Calendar className="text-slate-400 shrink-0 mt-0.5" size={16} />
                    <div>
                      <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Date</span>
                      <span className="text-sm font-semibold text-slate-700">{viewingApp.interview.date}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Clock className="text-slate-400 shrink-0 mt-0.5" size={16} />
                    <div>
                      <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Time</span>
                      <span className="text-sm font-semibold text-slate-700">{viewingApp.interview.time}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Sparkles className="text-slate-400 shrink-0 mt-0.5" size={16} />
                    <div>
                      <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Mode</span>
                      <span className="text-sm font-semibold text-slate-700">{viewingApp.interview.mode}</span>
                    </div>
                  </div>

                  {viewingApp.interview.mode === 'Online' ? (
                    <div className="flex items-start gap-3">
                      <Video className="text-slate-400 shrink-0 mt-0.5" size={16} />
                      <div className="overflow-hidden w-full">
                        <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Meeting Link</span>
                        <a 
                          href={viewingApp.interview.meetingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 hover:underline break-all"
                        >
                          {viewingApp.interview.meetingLink}
                        </a>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start gap-3">
                      <MapPin className="text-slate-400 shrink-0 mt-0.5" size={16} />
                      <div>
                        <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Office Address</span>
                        <span className="text-sm font-semibold text-slate-700">{viewingApp.interview.officeAddress}</span>
                      </div>
                    </div>
                  )}

                  {viewingApp.interview.notes && (
                    <div className="flex items-start gap-3 pt-2 border-t border-slate-100">
                      <FileText className="text-slate-400 shrink-0 mt-0.5" size={16} />
                      <div>
                        <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Additional Notes</span>
                        <p className="text-sm text-slate-600 mt-1 bg-slate-50 p-2.5 rounded-lg border border-slate-100 font-medium italic">
                          {viewingApp.interview.notes}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Mail Sending Status */}
                  <div className="flex items-center gap-2.5 p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-800">
                    <div className="w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center text-white text-xs font-extrabold shadow-sm">✓</div>
                    <div>
                      <span className="block text-xs font-bold text-emerald-600 uppercase tracking-wider">Mail Status</span>
                      <span className="text-xs font-bold text-emerald-700">Invitation Email Sent Successfully</span>
                    </div>
                  </div>
                </div>

              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end px-6 py-4 border-t border-slate-100 bg-slate-50">
                <button
                  onClick={() => setIsDetailsOpen(false)}
                  className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold text-sm rounded-xl shadow-md transition cursor-pointer"
                >
                  Close
                </button>
              </div>

            </div>
          </div>
        )}

      </main>
    </div>
  );
};

export default Candidates;
