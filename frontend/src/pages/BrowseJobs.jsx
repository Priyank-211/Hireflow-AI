import React, { useState, useEffect } from 'react';
import NavBar from '../components/NavBar';
import { Search, Briefcase, MapPin, Calendar, CheckCircle, Upload, X, Tag, ChevronDown, ChevronUp } from 'lucide-react';
import { getJobs } from '../services/jobService';
import { getMyApplications, applyToJob } from '../services/applicationService';

const BrowseJobs = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [appliedJobs, setAppliedJobs] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedJob, setExpandedJob] = useState(null);

  // Resume Modal State
  const [applyingJobId, setApplyingJobId] = useState(null);
  const [applyingJobTitle, setApplyingJobTitle] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const jobsResponse = await getJobs();
      setJobs(jobsResponse.data);

      const appsResponse = await getMyApplications();
      const appliedIds = appsResponse.data.map(app => app.job?._id || app.job);
      setAppliedJobs(appliedIds);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleApplyClick = (job) => {
    setApplyingJobId(job._id);
    setApplyingJobTitle(job.title);
    setSelectedFile(null);
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    if (!applyingJobId || !selectedFile) return;

    if (selectedFile.type !== "application/pdf") {
      alert("Please upload a PDF file only.");
      return;
    }

    try {
      setSubmitting(true);
      await applyToJob(applyingJobId, selectedFile);
      setAppliedJobs([...appliedJobs, applyingJobId]);
      setApplyingJobId(null);
      setApplyingJobTitle('');
      setSelectedFile(null);
      // Show success notification
      alert("✅ Application submitted successfully! Our team will review your profile and get back to you. Check 'My Applications' to track your status.");
    } catch (error) {
      console.error("Apply error:", error);
      alert(error.response?.data?.message || "Failed to submit application");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleExpand = (jobId) => {
    setExpandedJob(expandedJob === jobId ? null : jobId);
  };

  const filteredJobs = jobs.filter(job =>
    job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (job.requiredSkills || []).some(s => s.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <NavBar />
      
      <main className="max-w-5xl mx-auto p-6 md:p-8">
        
        {/* Header and Search */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Browse Open Positions</h1>
            <p className="text-slate-500 mt-1">Discover opportunities matching your skill set and apply with your resume.</p>
          </div>

          <div className="relative max-w-sm w-full shrink-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search by title, skill, or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 bg-white rounded-xl outline-none focus:border-blue-500 text-sm shadow-sm"
            />
          </div>
        </div>

        {/* Jobs List */}
        <div className="grid grid-cols-1 gap-5">
          {loading ? (
            <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 shadow-sm text-slate-400 font-medium">
              Loading open positions...
            </div>
          ) : filteredJobs.map((job) => {
            const isApplied = appliedJobs.includes(job._id);
            const isExpanded = expandedJob === job._id;

            return (
              <div key={job._id} className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200">
                
                {/* Main job card row */}
                <div className="p-6 flex flex-col md:flex-row md:items-start md:justify-between gap-6">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shrink-0">
                      <Briefcase size={22} />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-lg text-slate-800">{job.title}</h3>
                      <div className="flex flex-wrap items-center gap-y-1 gap-x-3 text-sm text-slate-500 mt-1">
                        <span className="font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded text-xs">
                          {job.department}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin size={13} />
                          {job.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar size={13} />
                          {new Date(job.date || job.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                      </div>

                      {/* Required Skills Preview */}
                      {job.requiredSkills && job.requiredSkills.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {job.requiredSkills.slice(0, 5).map((skill, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-700 text-xs font-semibold rounded border border-blue-100"
                            >
                              <Tag size={9} />
                              {skill}
                            </span>
                          ))}
                          {job.requiredSkills.length > 5 && (
                            <span className="px-2 py-0.5 text-xs text-slate-400 font-medium">
                              +{job.requiredSkills.length - 5} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-start gap-3 shrink-0">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {job.type}
                    </span>

                    <button
                      onClick={() => handleApplyClick(job)}
                      disabled={isApplied}
                      className={`w-full md:w-auto px-5 py-2.5 rounded-xl font-semibold text-sm shadow-sm transition-all cursor-pointer ${
                        isApplied
                          ? 'bg-emerald-500 text-white cursor-default flex items-center justify-center gap-1.5'
                          : 'bg-blue-600 hover:bg-blue-700 text-white'
                      }`}
                    >
                      {isApplied ? (
                        <>
                          <CheckCircle size={15} />
                          Applied
                        </>
                      ) : (
                        'Apply Now'
                      )}
                    </button>

                    {/* Expand / Collapse toggle */}
                    {job.description && (
                      <button
                        onClick={() => toggleExpand(job._id)}
                        className="flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-blue-600 transition cursor-pointer"
                      >
                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        {isExpanded ? 'Less' : 'Details'}
                      </button>
                    )}
                  </div>
                </div>

                {/* Expanded description */}
                {isExpanded && job.description && (
                  <div className="px-6 pb-6 border-t border-slate-100 pt-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Job Description</h4>
                    <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">{job.description}</p>

                    {job.requiredSkills && job.requiredSkills.length > 0 && (
                      <div className="mt-4">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">All Required Skills</h4>
                        <div className="flex flex-wrap gap-2">
                          {job.requiredSkills.map((skill, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded-lg border border-blue-100"
                            >
                              <Tag size={10} />
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {!loading && filteredJobs.length === 0 && (
            <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 shadow-sm text-slate-400 font-medium">
              No matching jobs found.
            </div>
          )}
        </div>

      </main>

      {/* Resume Upload Modal */}
      {applyingJobId && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden">
            
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="font-extrabold text-lg text-slate-800">Apply for Position</h3>
                <p className="text-xs text-slate-500 mt-0.5 font-medium">{applyingJobTitle}</p>
              </div>
              <button
                onClick={() => { setApplyingJobId(null); setApplyingJobTitle(''); }}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-200/50 transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleModalSubmit} className="p-6 space-y-6">
              <p className="text-sm text-slate-500 leading-relaxed">
                Please upload your resume in <strong>PDF format</strong> to submit your application. Our team will review your profile and get back to you.
              </p>

              {/* File Drop/Selection Box */}
              <div className="border-2 border-dashed border-slate-200 hover:border-blue-500 rounded-xl p-8 transition-colors flex flex-col items-center justify-center bg-slate-50/50 relative cursor-pointer group">
                <input
                  type="file"
                  required
                  accept=".pdf"
                  onChange={(e) => setSelectedFile(e.target.files[0])}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                
                <Upload className="text-slate-400 group-hover:text-blue-600 transition-colors mb-3" size={36} />
                
                {selectedFile ? (
                  <div className="text-center">
                    <span className="text-sm font-bold text-emerald-700 block truncate max-w-xs">{selectedFile.name}</span>
                    <span className="text-xs text-slate-400 block mt-0.5">{(selectedFile.size / 1024).toFixed(1)} KB — Ready to submit</span>
                  </div>
                ) : (
                  <div className="text-center">
                    <span className="text-sm font-semibold text-slate-600 block">Click to select your resume</span>
                    <span className="text-xs text-slate-400 block mt-0.5">PDF format only · Max 10MB</span>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setApplyingJobId(null); setApplyingJobTitle(''); }}
                  disabled={submitting}
                  className="px-4 py-2.5 border border-slate-200 hover:bg-slate-50 font-semibold rounded-xl text-sm cursor-pointer transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !selectedFile}
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold rounded-xl text-sm shadow-md flex items-center justify-center gap-1.5 cursor-pointer transition"
                >
                  {submitting ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default BrowseJobs;
