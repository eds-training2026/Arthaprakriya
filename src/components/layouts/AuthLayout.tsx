import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';

export const AuthLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-6">
      <div className="w-full max-w-md flex flex-col gap-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <Link to="/" className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 mb-2">
            <GraduationCap className="w-7 h-7 text-white" />
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-white">EduNexus Academy</h1>
          <p className="text-xs text-slate-400">Access your academic portal and learning dashboard</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl">
          <Outlet />
        </div>
      </div>
    </div>
  );
};
