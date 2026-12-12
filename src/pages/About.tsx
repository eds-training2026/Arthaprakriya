import React from 'react';
import { Award, Users, Globe, Shield } from 'lucide-react';

export const About: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-6 py-16 flex flex-col gap-16">
      <div className="flex flex-col items-center text-center max-w-2xl mx-auto gap-4">
        <span className="text-xs font-mono uppercase tracking-wider text-emerald-400">About EduNexus</span>
        <h1 className="text-4xl font-extrabold text-white tracking-tight">Transforming Global Higher Education</h1>
        <p className="text-slate-400 text-sm leading-relaxed">
          EduNexus is a premier educational ecosystem connecting ambitious students with elite institutions and specialized career-accelerating courses.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 flex flex-col gap-3">
          <Award className="w-8 h-8 text-emerald-400" />
          <h3 className="font-bold text-white text-base">Accredited Excellence</h3>
          <p className="text-xs text-slate-400 leading-relaxed">All partner institutions meet rigorous international academic quality standards.</p>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 flex flex-col gap-3">
          <Users className="w-8 h-8 text-teal-400" />
          <h3 className="font-bold text-white text-base">Expert Mentorship</h3>
          <p className="text-xs text-slate-400 leading-relaxed">Learn directly from industry leaders and distinguished university professors.</p>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 flex flex-col gap-3">
          <Globe className="w-8 h-8 text-emerald-400" />
          <h3 className="font-bold text-white text-base">Global Community</h3>
          <p className="text-xs text-slate-400 leading-relaxed">Join a thriving network of over 45,000 students across 60 countries.</p>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 flex flex-col gap-3">
          <Shield className="w-8 h-8 text-teal-400" />
          <h3 className="font-bold text-white text-base">Secure Platform</h3>
          <p className="text-xs text-slate-400 leading-relaxed">Built with secure Supabase authentication and role-based portals.</p>
        </div>
      </div>
    </div>
  );
};
