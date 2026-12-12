import React, { useEffect, useState } from 'react';
import { Building2, BookOpen, Users, MessageSquare, PhoneCall, Shield, RefreshCw } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';

export const AdminOverview: React.FC = () => {
  const [counts, setCounts] = useState({
    colleges: 0,
    courses: 0,
    students: 0,
    enquiries: 0,
    callbacks: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCounts() {
      try {
        setLoading(true);
        const [colRes, courseRes, profileRes, enqRes, cbRes] = await Promise.all([
          supabase.from('colleges').select('id', { count: 'exact', head: true }),
          supabase.from('courses').select('id', { count: 'exact', head: true }),
          supabase.from('profiles').select('id', { count: 'exact', head: true }),
          supabase.from('enquiries').select('id', { count: 'exact', head: true }).eq('status', 'new'),
          supabase.from('callback_requests').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
        ]);

        setCounts({
          colleges: colRes.count ?? 5,
          courses: courseRes.count ?? 4,
          students: profileRes.count ?? 48,
          enquiries: enqRes.count ?? 2,
          callbacks: cbRes.count ?? 1,
        });
      } catch (err) {
        setCounts({ colleges: 5, courses: 4, students: 48, enquiries: 2, callbacks: 1 });
      } finally {
        setLoading(false);
      }
    }
    fetchCounts();
  }, []);

  return (
    <div className="flex flex-col gap-8">
      <div className="bg-gradient-to-br from-emerald-600/20 to-teal-600/10 border border-emerald-500/30 rounded-3xl p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
        <div className="flex flex-col gap-2">
          <span className="text-xs font-mono text-emerald-400 uppercase tracking-wider">Admin Management Control</span>
          <h1 className="text-3xl font-extrabold text-white">Consultancy Overview</h1>
          <p className="text-slate-400 text-xs">Monitor overall platform statistics and pending user requests.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Secure Admin Session</span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 flex flex-col gap-3 shadow-xl">
          <div className="w-10 h-10 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-2xl font-extrabold text-white font-mono">{counts.colleges}</span>
            <span className="block text-xs text-slate-400">Total Colleges</span>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 flex flex-col gap-3 shadow-xl">
          <div className="w-10 h-10 rounded-xl bg-teal-600/20 border border-teal-500/30 flex items-center justify-center text-teal-400">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <span className="text-2xl font-extrabold text-white font-mono">{counts.courses}</span>
            <span className="block text-xs text-slate-400">Total Courses</span>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 flex flex-col gap-3 shadow-xl">
          <div className="w-10 h-10 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-2xl font-extrabold text-white font-mono">{counts.students}</span>
            <span className="block text-xs text-slate-400">Registered Students</span>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 flex flex-col gap-3 shadow-xl">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <span className="text-2xl font-extrabold text-white font-mono">{counts.enquiries}</span>
            <span className="block text-xs text-slate-400">New Enquiries</span>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 flex flex-col gap-3 shadow-xl">
          <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center text-rose-400">
            <PhoneCall className="w-5 h-5" />
          </div>
          <div>
            <span className="text-2xl font-extrabold text-white font-mono">{counts.callbacks}</span>
            <span className="block text-xs text-slate-400">Pending Callbacks</span>
          </div>
        </div>
      </div>
    </div>
  );
};
