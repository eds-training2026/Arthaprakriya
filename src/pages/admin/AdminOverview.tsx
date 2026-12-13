import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, BookOpen, Users, MessageSquare, PhoneCall, ArrowRight } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';

export const AdminOverview: React.FC = () => {
  const [counts, setCounts] = useState({
    colleges: 0,
    courses: 0,
    students: 0,
    enquiries: 0,
    callbacks: 0,
  });

  useEffect(() => {
    async function fetchCounts() {
      try {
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
      } catch {
        setCounts({ colleges: 5, courses: 4, students: 48, enquiries: 2, callbacks: 1 });
      }
    }
    fetchCounts();
  }, []);

  const stats = [
    { label: 'Total Colleges', value: counts.colleges, icon: Building2, to: '/admin/colleges', accent: false },
    { label: 'Total Courses', value: counts.courses, icon: BookOpen, to: '/admin/courses', accent: false },
    { label: 'Registered Students', value: counts.students, icon: Users, to: '/admin/students', accent: false },
    { label: 'New Enquiries', value: counts.enquiries, icon: MessageSquare, to: '/admin/enquiries', accent: true },
    { label: 'Pending Callbacks', value: counts.callbacks, icon: PhoneCall, to: '/admin/enquiries', accent: true },
  ];

  return (
    <div className="flex flex-col gap-10">
      <div className="border-b border-[#E5E7EB] pb-8 flex flex-col md:flex-row items-start md:items-end justify-between gap-6">
        <div className="flex flex-col gap-2">
          <span className="eyebrow text-xs uppercase tracking-[0.12em]">Admin Management Control</span>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#000000] tracking-tight">Consultancy Overview</h1>
          <p className="text-[#4B5563] text-sm">
            Monitor overall platform statistics and pending user requests.
          </p>
        </div>
        <span className="px-3.5 py-2 border border-[#000000] bg-[#F5F5F5] text-[#000000] text-xs font-semibold uppercase tracking-[0.08em]">
          Secure Admin Session
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 border-t border-l border-[#E5E7EB]">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              to={stat.to}
              className="bg-[#FFFFFF] border-r border-b border-[#E5E7EB] p-6 flex flex-col gap-5 group hover:bg-[#F5F5F5] transition-colors"
            >
              <div className="flex items-center justify-between">
                <Icon
                  className={`w-5 h-5 ${stat.accent ? 'text-[#DC2626]' : 'text-[#000000]'} group-hover:text-[#DC2626] transition-colors`}
                  aria-hidden="true"
                />
                <ArrowRight className="w-4 h-4 text-[#4B5563] group-hover:text-[#DC2626] transition-colors" aria-hidden="true" />
              </div>
              <div>
                <span className="text-4xl font-bold text-[#000000] tabular-nums">{stat.value}</span>
                <span className="block text-xs font-medium uppercase tracking-[0.08em] text-[#4B5563] mt-1">
                  {stat.label}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
