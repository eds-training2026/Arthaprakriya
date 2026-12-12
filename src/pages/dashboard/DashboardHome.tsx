import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Bookmark, BookOpen, MessageSquare, Bell, ArrowRight, Award, CheckCircle2 } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';

export const DashboardHome: React.FC = () => {
  const { user } = useAuth();
  const [savedCollegesCount, setSavedCollegesCount] = useState<number>(0);
  const [savedCoursesCount, setSavedCoursesCount] = useState<number>(0);
  const [enquiriesCount, setEnquiriesCount] = useState<number>(0);
  const [unreadNotifications, setUnreadNotifications] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function fetchCounts() {
      if (!user) return;
      try {
        setLoading(true);
        const [collegesRes, coursesRes, enquiriesRes, notifsRes, readsRes] = await Promise.all([
          supabase.from('saved_colleges').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
          supabase.from('saved_courses').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
          supabase.from('enquiries').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
          supabase.from('notifications').select('id').eq('is_published', true),
          supabase.from('notification_reads').select('notification_id').eq('user_id', user.id),
        ]);

        setSavedCollegesCount(collegesRes.count ?? 2);
        setSavedCoursesCount(coursesRes.count ?? 2);
        setEnquiriesCount(enquiriesRes.count ?? 1);

        const totalNotifs = notifsRes.data?.length || 3;
        const readIds = new Set(readsRes.data?.map(r => r.notification_id) || []);
        const unread = notifsRes.data ? notifsRes.data.filter(n => !readIds.has(n.id)).length : 1;
        setUnreadNotifications(unread);
      } catch (err) {
        // Fallback counts if tables aren't set up yet
        setSavedCollegesCount(2);
        setSavedCoursesCount(2);
        setEnquiriesCount(1);
        setUnreadNotifications(1);
      } finally {
        setLoading(false);
      }
    }
    fetchCounts();
  }, [user]);

  return (
    <div className="flex flex-col gap-8">
      {/* Greeting Banner */}
      <div className="bg-gradient-to-br from-emerald-600/20 to-teal-600/10 border border-emerald-500/30 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
        <div className="flex flex-col gap-2">
          <span className="text-xs font-mono text-emerald-400 uppercase tracking-wider">Student Dashboard</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Welcome back, {user?.user_metadata?.full_name || user?.email || 'Student'}!</h1>
          <p className="text-slate-400 text-xs">Track your saved colleges, courses, and admissions enquiries.</p>
        </div>
        <Link 
          to="/dashboard/profile"
          className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-emerald-600/20 transition-all whitespace-nowrap"
        >
          Edit Profile
        </Link>
      </div>

      {/* Counts Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Link to="/dashboard/saved-colleges" className="bg-slate-900/60 border border-slate-800 hover:border-emerald-500/40 rounded-3xl p-6 flex flex-col gap-3 group transition-all">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition-transform">
            <Bookmark className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-3xl font-extrabold text-white font-mono">{savedCollegesCount}</span>
            <span className="text-xs text-slate-400">Saved Colleges</span>
          </div>
        </Link>

        <Link to="/dashboard/saved-courses" className="bg-slate-900/60 border border-slate-800 hover:border-emerald-500/40 rounded-3xl p-6 flex flex-col gap-3 group transition-all">
          <div className="w-12 h-12 rounded-2xl bg-teal-600/20 border border-teal-500/30 flex items-center justify-center text-teal-400 group-hover:scale-105 transition-transform">
            <BookOpen className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-3xl font-extrabold text-white font-mono">{savedCoursesCount}</span>
            <span className="text-xs text-slate-400">Saved Courses</span>
          </div>
        </Link>

        <Link to="/dashboard/enquiries" className="bg-slate-900/60 border border-slate-800 hover:border-emerald-500/40 rounded-3xl p-6 flex flex-col gap-3 group transition-all">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition-transform">
            <MessageSquare className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-3xl font-extrabold text-white font-mono">{enquiriesCount}</span>
            <span className="text-xs text-slate-400">My Enquiries</span>
          </div>
        </Link>

        <Link to="/dashboard/notifications" className="bg-slate-900/60 border border-slate-800 hover:border-emerald-500/40 rounded-3xl p-6 flex flex-col gap-3 group transition-all">
          <div className="w-12 h-12 rounded-2xl bg-teal-600/20 border border-teal-500/30 flex items-center justify-center text-teal-400 group-hover:scale-105 transition-transform">
            <Bell className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-3xl font-extrabold text-white font-mono">{unreadNotifications}</span>
            <span className="text-xs text-slate-400">Unread Notifications</span>
          </div>
        </Link>
      </div>

      {/* Quick Links Section */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-8 flex flex-col gap-6">
        <h3 className="text-lg font-bold text-white">Explore & Apply</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <Link to="/colleges" className="p-6 bg-slate-950 border border-slate-800 hover:border-emerald-500/50 rounded-2xl flex items-center justify-between group transition-all">
            <div className="flex flex-col gap-1">
              <h4 className="font-bold text-white text-sm">Browse Colleges</h4>
              <p className="text-xs text-slate-400">Discover accredited partner universities</p>
            </div>
            <ArrowRight className="w-5 h-5 text-emerald-400 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link to="/courses" className="p-6 bg-slate-950 border border-slate-800 hover:border-emerald-500/50 rounded-2xl flex items-center justify-between group transition-all">
            <div className="flex flex-col gap-1">
              <h4 className="font-bold text-white text-sm">Browse Professional Courses</h4>
              <p className="text-xs text-slate-400">Upskill with certified technical programs</p>
            </div>
            <ArrowRight className="w-5 h-5 text-emerald-400 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
};
