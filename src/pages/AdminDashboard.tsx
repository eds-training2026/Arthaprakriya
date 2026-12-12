import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Shield, Users, BookOpen, Activity, Server, CheckCircle2 } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="flex flex-col gap-8">
      <div className="bg-gradient-to-br from-emerald-600/20 to-teal-600/10 border border-emerald-500/30 rounded-3xl p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
        <div className="flex flex-col gap-2">
          <span className="text-xs font-mono text-emerald-400 uppercase tracking-wider">Administrator Control Center</span>
          <h1 className="text-3xl font-extrabold text-white">System Overview</h1>
          <p className="text-slate-400 text-xs">Logged in as Administrator: <span className="font-mono text-emerald-300">{user?.email}</span></p>
        </div>
        <div className="flex items-center gap-3">
          <span className="px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Supabase Connected</span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 flex flex-col gap-2">
          <span className="text-xs font-mono text-slate-400 uppercase">Total Users</span>
          <span className="text-3xl font-extrabold text-white font-mono">1,428</span>
          <span className="text-[11px] text-emerald-400">↑ 12% this month</span>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 flex flex-col gap-2">
          <span className="text-xs font-mono text-slate-400 uppercase">Active Colleges</span>
          <span className="text-3xl font-extrabold text-white font-mono">152</span>
          <span className="text-[11px] text-emerald-400">Fully Verified</span>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 flex flex-col gap-2">
          <span className="text-xs font-mono text-slate-400 uppercase">Active Courses</span>
          <span className="text-3xl font-extrabold text-white font-mono">310</span>
          <span className="text-[11px] text-emerald-400">Published</span>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 flex flex-col gap-2">
          <span className="text-xs font-mono text-slate-400 uppercase">System Latency</span>
          <span className="text-3xl font-extrabold text-white font-mono">18ms</span>
          <span className="text-[11px] text-emerald-400">Optimal</span>
        </div>
      </div>

      <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-8 flex flex-col gap-6">
        <h3 className="text-lg font-bold text-white">Recent System Activity</h3>
        <div className="space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-950 border border-slate-800">
            <span className="text-emerald-400">[USER_SIGNUP]</span>
            <span className="text-slate-300">New student account registered (alex.chen@example.com)</span>
            <span className="text-slate-500">2 mins ago</span>
          </div>
          <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-950 border border-slate-800">
            <span className="text-teal-400">[DB_MIGRATION]</span>
            <span className="text-slate-300">Supabase RLS policy updated for user_roles</span>
            <span className="text-slate-500">15 mins ago</span>
          </div>
          <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-950 border border-slate-800">
            <span className="text-emerald-400">[COURSE_UPDATE]</span>
            <span className="text-slate-300">Course #101 syllabus updated by Admin</span>
            <span className="text-slate-500">1 hour ago</span>
          </div>
        </div>
      </div>
    </div>
  );
};
