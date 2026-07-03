import React from 'react';
import NavBar from '../components/NavBar';
import { TrendingUp, Users, Award, Calendar, Activity } from 'lucide-react';

const Analytics = () => {
  const stats = [
    { title: 'Total Open Roles', value: '12', change: '+3 this month', icon: <TrendingUp className="text-blue-600" /> },
    { title: 'Total Candidates', value: '1,248', change: '+18% vs last week', icon: <Users className="text-emerald-600" /> },
    { title: 'Interviews Scheduled', value: '45', change: '8 today', icon: <Calendar className="text-purple-600" /> },
    { title: 'Offers Accepted', value: '8', change: '92% acceptance rate', icon: <Award className="text-amber-600" /> },
  ];

  const sourceMetrics = [
    { source: 'LinkedIn Job Board', percentage: 48, count: 599 },
    { source: 'Careers Portal', percentage: 28, count: 350 },
    { source: 'Internal Referrals', percentage: 14, count: 175 },
    { source: 'External Recruiter Agency', percentage: 10, count: 124 },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <NavBar />
      
      <main className="max-w-6xl mx-auto p-6 md:p-8">
        
        {/* Header Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Hiring Analytics</h1>
          <p className="text-slate-500 mt-1">Real-time indicators, conversion funnels, and sourcing reports.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, idx) => (
            <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-sm font-semibold text-slate-400 uppercase tracking-wider block">{stat.title}</span>
                <span className="text-3xl font-extrabold text-slate-800 block mt-2">{stat.value}</span>
                <span className="text-xs font-semibold text-slate-500 block mt-1">{stat.change}</span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center shrink-0">
                {stat.icon}
              </div>
            </div>
          ))}
        </div>

        {/* Breakdown & Performance Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Sourcing Channels Card */}
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Activity size={20} className="text-blue-500" /> Sourcing Channel Breakdown
            </h2>

            <div className="space-y-6">
              {sourceMetrics.map((metric, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex justify-between items-center text-sm font-semibold">
                    <span className="text-slate-700">{metric.source}</span>
                    <span className="text-slate-500">{metric.count} applicants ({metric.percentage}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${idx === 0 ? 'bg-blue-600' : idx === 1 ? 'bg-emerald-500' : idx === 2 ? 'bg-purple-500' : 'bg-amber-500'}`} 
                      style={{ width: `${metric.percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Activity / Conversion Metrics Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h2 className="text-xl font-bold text-slate-800 mb-6">Recruiting Funnel Efficiency</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2.5 border-b border-slate-100">
                <span className="text-sm font-semibold text-slate-600">Application to Interview</span>
                <span className="text-sm font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">24.5%</span>
              </div>
              <div className="flex justify-between items-center py-2.5 border-b border-slate-100">
                <span className="text-sm font-semibold text-slate-600">Interview to Shortlist</span>
                <span className="text-sm font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">12.8%</span>
              </div>
              <div className="flex justify-between items-center py-2.5 border-b border-slate-100">
                <span className="text-sm font-semibold text-slate-600">Shortlist to Offer Extended</span>
                <span className="text-sm font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded">42.1%</span>
              </div>
              <div className="flex justify-between items-center py-2.5">
                <span className="text-sm font-semibold text-slate-600">Offer Extended to Hire</span>
                <span className="text-sm font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded">91.8%</span>
              </div>
            </div>
          </div>

        </div>

      </main>
    </div>
  );
};

export default Analytics;
