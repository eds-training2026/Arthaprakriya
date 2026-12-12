import React from 'react';
import { useAuth } from '../context/AuthContext';
import { User, BookOpen, Award, CheckCircle2, Clock, ArrowRight } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { user, role } = useAuth();

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col gap-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-br from-emerald-600/20 to-teal-600/10 border border-emerald-500/30 rounded-3xl p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
        <div className="flex flex-col gap-2">
          <span className="text-xs font-mono text-emerald-400 uppercase tracking-wider">Student Portal</span>
          <h1 className="text-3xl font-extrabold text-white">Welcome back, {user?.user_metadata?.full_name || user?.email || 'Student'}!</h1>
          <p className="text-slate-400 text-xs">Role: <span className="font-mono text-emerald-300 uppercase">{role || 'student'}</span> · Session Active</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 bg-slate-900 border border-slate-800 rounded-2xl flex items-center gap-2 text-xs text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Enrolled in 2 Courses</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <span className="text-2xl font-bold text-white font-mono">2</span>
            <span className="block text-xs text-slate-400">Active Courses</span>
          </div>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-teal-600/20 border border-teal-500/30 flex items-center justify-center text-teal-400">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <span className="text-2xl font-bold text-white font-mono">85%</span>
            <span className="block text-xs text-slate-400">Average Completion</span>
          </div>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-2xl font-bold text-white font-mono">4</span>
            <span className="block text-xs text-slate-400">Certificates Earned</span>
          </div>
        </div>
      </div>

      {/* Enrolled Courses */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-8 flex flex-col gap-6">
        <h3 className="text-lg font-bold text-white">Your Enrolled Courses</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 flex flex-col gap-4">
            <div className="flex justify-between items-start">
              <h4 className="font-bold text-white text-sm">Full-Stack Cloud Architecture with Supabase & React</h4>
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2.5 py-1 rounded-full border border-emerald-500/20 font-mono">In Progress</span>
            </div>
            <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
              <div className="bg-emerald-500 h-full w-[75%]" />
            </div>
            <div className="flex justify-between text-xs text-slate-400">
              <span>75% Completed</span>
              <span>Module 3 of 4</span>
            </div>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 flex flex-col gap-4">
            <div className="flex justify-between items-start">
              <h4 className="font-bold text-white text-sm">Advanced PostgreSQL Database Design</h4>
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2.5 py-1 rounded-full border border-emerald-500/20 font-mono">In Progress</span>
            </div>
            <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
              <div className="bg-emerald-500 h-full w-[40%]" />
            </div>
            <div className="flex justify-between text-xs text-slate-400">
              <span>40% Completed</span>
              <span>Module 2 of 4</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
