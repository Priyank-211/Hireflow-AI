import React, { useState, useEffect } from 'react';
import NavBar from '../components/NavBar';
import { Briefcase, MapPin, Plus, ListFilter, Calendar, Tag, X } from 'lucide-react';
import { getJobs, createJob } from '../services/jobService';

const JobPosting = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newJob, setNewJob] = useState({
    title: '',
    department: 'Engineering',
    location: '',
    type: 'Full-time',
    description: '',
    requiredSkillsInput: '', // raw comma-separated input
  });

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const response = await getJobs();
      setJobs(response.data);
    } catch (error) {
      console.error("Error fetching jobs:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newJob.title || !newJob.location) return;

    // Parse skills from comma-separated string
    const requiredSkills = newJob.requiredSkillsInput
      .split(',')
      .map(s => s.trim())
      .filter(s => s !== '');

    try {
      await createJob({
        title: newJob.title,
        department: newJob.department,
        location: newJob.location,
        type: newJob.type,
        description: newJob.description,
        requiredSkills,
      });
      fetchJobs();
      setNewJob({ title: '', department: 'Engineering', location: '', type: 'Full-time', description: '', requiredSkillsInput: '' });
      setShowAddForm(false);
    } catch (error) {
      console.error("Error creating job:", error);
      alert(error.response?.data?.message || "Failed to post job");
    }
  };

  const getSkillsPreview = (skillsInput) => {
    if (!skillsInput.trim()) return [];
    return skillsInput.split(',').map(s => s.trim()).filter(s => s !== '');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <NavBar />
      
      <main className="max-w-6xl mx-auto p-6 md:p-8">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Job Postings</h1>
            <p className="text-slate-500 mt-1">Manage and publish your organization's open roles.</p>
          </div>
          
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-xl shadow-sm transition-all duration-200 cursor-pointer"
          >
            <Plus size={20} />
            Post New Job
          </button>
        </div>

        {/* Add Job Form */}
        {showAddForm && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-md mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-800">Create a New Job Listing</h2>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Row 1: Title + Location */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-600 mb-1.5">Job Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Senior Frontend Engineer"
                    value={newJob.title}
                    onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm transition"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-600 mb-1.5">Location *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Remote / London, UK"
                    value={newJob.location}
                    onChange={(e) => setNewJob({ ...newJob, location: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm transition"
                  />
                </div>
              </div>

              {/* Row 2: Department + Type */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-600 mb-1.5">Department</label>
                  <select
                    value={newJob.department}
                    onChange={(e) => setNewJob({ ...newJob, department: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm transition"
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Research & AI">Research & AI</option>
                    <option value="Product">Product</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Design">Design</option>
                    <option value="Sales">Sales</option>
                    <option value="Finance">Finance</option>
                    <option value="Human Resources">Human Resources</option>
                    <option value="Operations">Operations</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-600 mb-1.5">Job Type</label>
                  <select
                    value={newJob.type}
                    onChange={(e) => setNewJob({ ...newJob, type: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm transition"
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>
              </div>

              {/* Job Description */}
              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-1.5">
                  Job Description *
                  <span className="ml-2 text-xs font-normal text-slate-400">— Used by AI to screen candidates</span>
                </label>
                <textarea
                  required
                  rows={5}
                  placeholder="Describe the role, responsibilities, expectations, and what a typical day looks like. Be specific — the AI uses this to evaluate candidates."
                  value={newJob.description}
                  onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm leading-relaxed resize-none transition"
                />
              </div>

              {/* Required Skills */}
              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-1.5">
                  Required Skills *
                  <span className="ml-2 text-xs font-normal text-slate-400">— Comma separated (e.g. React, Node.js, MongoDB)</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. React, TypeScript, Node.js, REST APIs, MongoDB"
                  value={newJob.requiredSkillsInput}
                  onChange={(e) => setNewJob({ ...newJob, requiredSkillsInput: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm transition"
                />

                {/* Live skill preview tags */}
                {getSkillsPreview(newJob.requiredSkillsInput).length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {getSkillsPreview(newJob.requiredSkillsInput).map((skill, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded-lg border border-blue-100"
                      >
                        <Tag size={10} />
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-5 py-2.5 border border-slate-200 hover:bg-slate-50 font-semibold rounded-xl text-sm transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm shadow-sm transition cursor-pointer"
                >
                  Publish Job
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Jobs List */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
            <span className="font-semibold text-slate-700 flex items-center gap-2">
              <ListFilter size={18} />
              Active Listings ({jobs.length})
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {loading ? (
              <div className="p-12 text-center text-slate-400 font-medium">Loading your job listings...</div>
            ) : jobs.length === 0 ? (
              <div className="p-12 text-center text-slate-400 font-medium">
                You haven't posted any jobs yet. Click "Post New Job" to get started!
              </div>
            ) : (
              jobs.map((job) => (
                <div key={job._id} className="p-6 hover:bg-slate-50 transition-all duration-150">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shrink-0">
                        <Briefcase size={22} />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-lg text-slate-800">{job.title}</h3>
                        <div className="flex flex-wrap items-center gap-y-1 gap-x-4 mt-1 text-sm text-slate-500">
                          <span className="font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                            {job.department}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin size={14} />
                            {job.location}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar size={14} />
                            Posted {new Date(job.date || job.createdAt).toISOString().split('T')[0]}
                          </span>
                        </div>

                        {/* Description preview */}
                        {job.description && (
                          <p className="text-slate-500 text-sm mt-2 leading-relaxed max-w-2xl line-clamp-2">
                            {job.description}
                          </p>
                        )}

                        {/* Required Skills Tags */}
                        {job.requiredSkills && job.requiredSkills.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-3">
                            {job.requiredSkills.map((skill, idx) => (
                              <span
                                key={idx}
                                className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-700 text-xs font-semibold rounded border border-blue-100"
                              >
                                <Tag size={10} />
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {job.type}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </main>
    </div>
  );
};

export default JobPosting;
