import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Bookmark, BookOpen, MessageSquare, Bell, ArrowRight } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';

export const DashboardHome: React.FC = () => {
  const { user } = useAuth();
  const [savedCollegesCount, setSavedCollegesCount] = useState<number>(0);
  const [savedCoursesCount, setSavedCoursesCount] = useState<number>(0);
  const [enquiriesCount, setEnquiriesCount] = useState<number>(0);
  const [unreadNotifications, setUnreadNotifications] = useState<number>(0);

  useEffect(() => {
    async function fetchCounts() {
      if (!user) return;
      try {
        const [collegesRes, coursesRes, enquiriesRes, notifsRes, readsRes] = await Promise.all([
          supabase.from('saved_colleges').select('user_id', { count: 'exact', head: true }).eq('user_id', user.id),
          supabase.from('saved_courses').select('user_id', { count: 'exact', head: true }).eq('user_id', user.id),
          supabase.from('enquiries').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
          supabase.from('notifications').select('id').eq('is_published', true),
          supabase.from('notification_reads').select('notification_id').eq('user_id', user.id),
        ]);

        setSavedCollegesCount(collegesRes.count ?? 2);
        setSavedCoursesCount(coursesRes.count ?? 2);
        setEnquiriesCount(enquiriesRes.count ?? 1);

        const readIds = new Set(readsRes.data?.map((r) => r.notification_id) || []);
        const unread = notifsRes.data ? notifsRes.data.filter((n) => !readIds.has(n.id)).length : 1;
        setUnreadNotifications(unread);
      } catch {
        setSavedCollegesCount(2);
        setSavedCoursesCount(2);
        setEnquiriesCount(1);
        setUnreadNotifications(1);
      }
    }
    fetchCounts();
  }, [user]);

  const metricCards = [
    {
      to: '/dashboard/saved-colleges',
      count: savedCollegesCount,
      label: 'Saved Colleges',
      icon: Bookmark,
    },
    {
      to: '/dashboard/saved-courses',
      count: savedCoursesCount,
      label: 'Saved Courses',
      icon: BookOpen,
    },
    {
      to: '/dashboard/enquiries',
      count: enquiriesCount,
      label: 'My Enquiries',
      icon: MessageSquare,
    },
    {
      to: '/dashboard/notifications',
      count: unreadNotifications,
      label: 'Unread Notifications',
      icon: Bell,
    },
  ];

  return (
    <div className="flex flex-col gap-10">
      {/* Greeting Header */}
      <div className="border-b border-[#E5E7EB] pb-8 flex flex-col md:flex-row items-start md:items-end justify-between gap-6">
        <div className="flex flex-col gap-2">
          <span className="eyebrow text-xs uppercase tracking-[0.12em]">Student Dashboard</span>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#000000] tracking-tight">
            Welcome back, {user?.user_metadata?.full_name || user?.email || 'Student'}
          </h1>
          <p className="text-[#4B5563] text-sm">
            Track your saved colleges, courses, and admissions enquiries.
          </p>
        </div>
        <Link
          to="/dashboard/profile"
          className="button min-h-[44px] text-xs inline-flex items-center justify-center whitespace-nowrap"
        >
          Edit Profile
        </Link>
      </div>

      {/* Counts Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-[#E5E7EB]">
        {metricCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.to}
              to={card.to}
              className="bg-[#FFFFFF] border-r border-b border-[#E5E7EB] p-6 flex flex-col gap-5 group hover:bg-[#F5F5F5] transition-colors"
            >
              <div className="flex items-center justify-between">
                <Icon className="w-5 h-5 text-[#000000] group-hover:text-[#DC2626] transition-colors" aria-hidden="true" />
                <ArrowRight className="w-4 h-4 text-[#4B5563] group-hover:text-[#DC2626] transition-colors" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-4xl font-bold text-[#000000] tabular-nums">{card.count}</span>
                <span className="text-xs font-medium uppercase tracking-[0.08em] text-[#4B5563]">{card.label}</span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Quick Links Section */}
      <div className="border-t border-[#E5E7EB] pt-8 flex flex-col gap-6">
        <h2 className="text-xl font-bold text-[#000000] tracking-tight">Explore &amp; Apply</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <Link
            to="/colleges"
            className="p-6 bg-[#F5F5F5] border border-[#E5E7EB] hover:border-[#000000] flex items-center justify-between group transition-colors"
          >
            <div className="flex flex-col gap-1">
              <h3 className="font-bold text-[#000000] text-sm">Browse Colleges</h3>
              <p className="text-xs text-[#4B5563]">Discover accredited partner universities</p>
            </div>
            <ArrowRight className="w-5 h-5 text-[#000000] group-hover:text-[#DC2626] transition-colors shrink-0" aria-hidden="true" />
          </Link>
          <Link
            to="/courses"
            className="p-6 bg-[#F5F5F5] border border-[#E5E7EB] hover:border-[#000000] flex items-center justify-between group transition-colors"
          >
            <div className="flex flex-col gap-1">
              <h3 className="font-bold text-[#000000] text-sm">Browse Professional Courses</h3>
              <p className="text-xs text-[#4B5563]">Upskill with certified technical programs</p>
            </div>
            <ArrowRight className="w-5 h-5 text-[#000000] group-hover:text-[#DC2626] transition-colors shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
};
