import React, { useState, useEffect } from 'react';
import NavBar from '../components/NavBar';
import { Briefcase, Calendar, CheckCircle2, XCircle, Clock, RefreshCw, Video, MapPin, FileText } from 'lucide-react';
import { getMyApplications } from '../services/applicationService';

const MyApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const response = await getMyApplications();
      setApplications(response.data);
    } catch (error) {
      console.error("Error fetching applications:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const getStatusConfig = (status) => {
    switch (status) {
      case 'Shortlisted':
        return {
          label: '🎉 Congratulations! You have been selected.',
          sublabel: 'The hiring team has reviewed your application and would like to move forward with you.',
          bannerClass: 'bg-emerald-50 border-l-emerald-500',
          icon: <CheckCircle2 className="text-emerald-600 shrink-0" size={26} />,
          badge: 'text-emerald-700 bg-emerald-50 border-emerald-200',
          badgeLabel: 'Selected',
          stage: 4,
          progressColor: 'bg-emerald-500',
        };
      case 'Interview Scheduled':
        return {
          label: '📅 Interview Invitation Sent',
          sublabel: 'The hiring team has scheduled an interview with you. Please review details below and prepare accordingly.',
          bannerClass: 'bg-blue-50 border-l-blue-500',
          icon: <Calendar className="text-blue-500 shrink-0" size={26} />,
          badge: 'text-blue-700 bg-blue-50 border-blue-200 border-dashed',
          badgeLabel: 'Interview Scheduled',
          stage: 3,
          progressColor: 'bg-blue-500',
        };
      case 'Rejected':
        return {
          label: 'Your application was not selected.',
          sublabel: 'Thank you for applying. Your profile was carefully reviewed but did not match the current requirements. Keep applying!',
          bannerClass: 'bg-rose-50 border-l-rose-400',
          icon: <XCircle className="text-rose-400 shrink-0" size={26} />,
          badge: 'text-rose-700 bg-rose-50 border-rose-200',
          badgeLabel: 'Not Selected',
          stage: 4,
          progressColor: 'bg-rose-400',
        };
      case 'Review':
        return {
          label: 'Your application is under review.',
          sublabel: 'The hiring team is currently evaluating your profile. You will be notified of the outcome soon.',
          bannerClass: 'bg-amber-50 border-l-amber-400',
          icon: <Clock className="text-amber-500 shrink-0" size={26} />,
          badge: 'text-amber-700 bg-amber-50 border-amber-200',
          badgeLabel: 'Under Review',
          stage: 3,
          progressColor: 'bg-amber-400',
        };
      case 'Screening':
      case 'Analysis Failed':
      default:
        return {
          label: 'Your application has been received.',
          sublabel: 'We have received your application and it is currently being processed. Please check back later.',
          bannerClass: 'bg-blue-50 border-l-blue-400',
          icon: <Briefcase className="text-blue-500 shrink-0" size={26} />,
          badge: 'text-blue-700 bg-blue-50 border-blue-200',
          badgeLabel: 'In Progress',
          stage: 2,
          progressColor: 'bg-blue-500',
        };
    }
  };

  const stages = [
    { label: 'Applied', description: 'Application received' },
    { label: 'Processing', description: 'Being reviewed' },
    { label: 'HR Review', description: 'Reviewed by hiring team' },
    { label: 'Decision', description: 'Final decision made' },
  ];

  // Returns exact visual state for each step dot based on actual application flow
  const getStepState = (idx, status) => {
    switch (status) {
      case 'Shortlisted':
        // All 4 steps fully completed — green checkmarks
        return 'completed';

      case 'Interview Scheduled':
        // Applied, Processing, HR Review complete. Final Decision pending.
        if (idx < 3) return 'completed';
        if (idx === 3) return 'current';
        return 'empty';

      case 'Rejected':
        // Only Applied (0) happened; HR Review & Interview NEVER happened
        // Processing (1) and HR Review (2) stay grey; Decision (3) = red X
        if (idx === 0) return 'completed';   // Applied — happened ✓
        if (idx === 3) return 'rejected';    // Decision — red X
        return 'empty';                      // Processing, HR Review — grey, didn't happen

      case 'Review':
        // Applied + Processing done; currently at HR Review
        if (idx < 2) return 'completed';
        if (idx === 2) return 'current';
        return 'empty';

      case 'Screening':
      case 'Analysis Failed':
      default:
        // Applied done; currently processing
        if (idx === 0) return 'completed';
        if (idx === 1) return 'current';
        return 'empty';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <NavBar />

      <main className="max-w-5xl mx-auto p-6 md:p-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">My Applications</h1>
            <p className="text-slate-500 mt-1">Track the status of your submitted applications.</p>
          </div>
          <button
            onClick={fetchApplications}
            className="flex items-center gap-2 px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-semibold text-sm rounded-xl shadow-sm transition cursor-pointer"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        {/* Applications List */}
        <div className="space-y-6">
          {loading ? (
            <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 shadow-sm text-slate-400 font-medium">
              Loading your applications...
            </div>
          ) : applications.length === 0 ? (
            <div className="bg-white p-16 text-center rounded-2xl border border-slate-200 shadow-sm">
              <Briefcase className="mx-auto text-slate-300 mb-4" size={48} />
              <h3 className="text-lg font-bold text-slate-700">No Applications Yet</h3>
              <p className="text-slate-400 mt-2 text-sm">Browse open positions and submit your first application.</p>
            </div>
          ) : (
            applications.map((app) => {
              const config = getStatusConfig(app.status);
              const jobTitle = app.job?.title || "Unknown Position";
              const jobDepartment = app.job?.department || "N/A";
              const jobLocation = app.job?.location || "";
              const dateSubmitted = new Date(app.createdAt).toLocaleDateString('en-GB', {
                day: 'numeric', month: 'short', year: 'numeric'
              });

              return (
                <div key={app._id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

                  {/* Job Header */}
                  <div className="p-6 border-b border-slate-100">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shrink-0">
                          <Briefcase size={22} />
                        </div>
                        <div>
                          <h3 className="font-bold text-lg text-slate-800">{jobTitle}</h3>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-0.5 text-sm text-slate-500">
                            <span className="font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded text-xs">{jobDepartment}</span>
                            {jobLocation && <span>📍 {jobLocation}</span>}
                            <span className="flex items-center gap-1">
                              <Calendar size={13} />
                              Submitted {dateSubmitted}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Status Badge */}
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border shrink-0 ${config.badge}`}>
                        {config.badgeLabel}
                      </span>
                    </div>
                  </div>

                  {/* Status Banner */}
                  <div className={`px-6 py-4 border-b border-slate-100 flex items-start gap-4 border-l-4 ${config.bannerClass}`}>
                    {config.icon}
                    <div>
                      <div className="font-bold text-slate-800 text-sm">{config.label}</div>
                      <p className="text-sm text-slate-500 mt-0.5 leading-relaxed">{config.sublabel}</p>
                    </div>
                  </div>

                  {/* Interview Details Panel */}
                  {app.status === 'Interview Scheduled' && app.interview && (
                    <div className="mx-6 mt-6 p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-4 shadow-sm animate-fade-in text-slate-900">
                      <div className="flex items-center gap-2 text-blue-700 font-extrabold text-sm uppercase tracking-wider">
                        <Calendar size={16} />
                        <span>Interview Schedule & Details</span>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                        <div className="bg-white p-3.5 rounded-xl border border-slate-100 shadow-sm flex items-start gap-2.5">
                          <Calendar className="text-slate-400 mt-0.5 shrink-0" size={16} />
                          <div>
                            <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Date</span>
                            <span className="font-bold text-slate-700">{app.interview.date}</span>
                          </div>
                        </div>

                        <div className="bg-white p-3.5 rounded-xl border border-slate-100 shadow-sm flex items-start gap-2.5">
                          <Clock className="text-slate-400 mt-0.5 shrink-0" size={16} />
                          <div>
                            <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Time</span>
                            <span className="font-bold text-slate-700">{app.interview.time}</span>
                          </div>
                        </div>

                        <div className="bg-white p-3.5 rounded-xl border border-slate-100 shadow-sm flex items-start gap-2.5">
                          {app.interview.mode === 'Online' ? (
                            <Video className="text-blue-500 mt-0.5 shrink-0" size={16} />
                          ) : (
                            <MapPin className="text-amber-500 mt-0.5 shrink-0" size={16} />
                          )}
                          <div>
                            <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Mode</span>
                            <span className="font-bold text-slate-700">{app.interview.mode}</span>
                          </div>
                        </div>
                      </div>

                      {app.interview.mode === 'Online' && app.interview.meetingLink && (
                        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex items-start gap-2.5 overflow-hidden">
                            <Video className="text-blue-500 shrink-0 mt-0.5" size={16} />
                            <div className="overflow-hidden">
                              <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Meeting Link</span>
                              <a 
                                href={app.interview.meetingLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm font-semibold text-blue-600 hover:text-blue-700 hover:underline break-all"
                              >
                                {app.interview.meetingLink}
                              </a>
                            </div>
                          </div>
                          <a 
                            href={app.interview.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition whitespace-nowrap"
                          >
                            <Video size={13} />
                            Join Interview
                          </a>
                        </div>
                      )}

                      {app.interview.mode === 'Offline' && app.interview.officeAddress && (
                        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-start gap-2.5">
                          <MapPin className="text-amber-500 shrink-0 mt-0.5" size={16} />
                          <div>
                            <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Office Address</span>
                            <span className="text-sm font-semibold text-slate-700">{app.interview.officeAddress}</span>
                          </div>
                        </div>
                      )}

                      {app.interview.notes && (
                        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-start gap-2.5">
                          <FileText className="text-slate-400 shrink-0 mt-0.5" size={16} />
                          <div>
                            <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Notes & Preparation Instructions</span>
                            <p className="text-sm text-slate-600 mt-1 italic font-medium">
                              {app.interview.notes}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Progress Tracker */}
                  <div className="p-6">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-5">Application Journey</h4>

                    <div className="relative">
                      {/* Static background line */}
                      <div className="absolute top-4 left-4 right-4 h-0.5 bg-slate-100 z-0" />

                      <div className="grid grid-cols-4 gap-2 relative z-10">
                        {stages.map((step, idx) => {
                          const state = getStepState(idx, app.status);

                          const dotClass =
                            state === 'completed' ? 'bg-emerald-500 text-white border-emerald-500' :
                            state === 'current'   ? 'bg-blue-600 text-white border-blue-600' :
                            state === 'rejected'  ? 'bg-rose-500 text-white border-rose-500' :
                            /* empty */             'bg-white text-slate-300 border-slate-200';

                          const labelClass =
                            state === 'completed' ? 'text-emerald-600' :
                            state === 'current'   ? 'text-blue-600' :
                            state === 'rejected'  ? 'text-rose-500' :
                            /* empty */             'text-slate-400';

                          return (
                            <div key={idx} className="flex flex-col items-center text-center">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm mb-2 shadow-sm border-2 transition-all ${dotClass}`}>
                                {state === 'completed' ? (
                                  <CheckCircle2 size={15} />
                                ) : state === 'rejected' ? (
                                  <XCircle size={15} />
                                ) : (
                                  idx + 1
                                )}
                              </div>
                              <span className={`text-xs font-bold ${labelClass}`}>
                                {step.label}
                              </span>
                              <span className="text-xs text-slate-400 mt-0.5 hidden sm:block">{step.description}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                </div>
              );
            })
          )}
        </div>

      </main>
    </div>
  );
};

export default MyApplications;
