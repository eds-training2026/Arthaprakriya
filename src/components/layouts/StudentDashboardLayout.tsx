import React from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { User, Bookmark, BookOpen, MessageSquare, Bell, Settings, LogOut, Home, GraduationCap, Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const StudentDashboardLayout: React.FC = () => {
  const { user, role, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const navItems = [
    { label: 'Overview', path: '/dashboard', icon: Home },
    { label: 'Saved Colleges', path: '/dashboard/saved-colleges', icon: Bookmark },
    { label: 'Saved Courses', path: '/dashboard/saved-courses', icon: BookOpen },
    { label: 'My Enquiries', path: '/dashboard/enquiries', icon: MessageSquare },
    { label: 'Notifications', path: '/dashboard/notifications', icon: Bell },
    { label: 'Profile Settings', path: '/dashboard/profile', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 hidden md:flex flex-col shrink-0">
        <div className="h-20 px-6 flex items-center gap-3 border-b border-slate-800">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-lg">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <span className="text-sm font-bold text-white block">Student Portal</span>
            <span className="text-[11px] text-emerald-400 font-mono">EduNexus Academy</span>
          </div>
        </div>

        <nav className="flex-1 p-6 space-y-1.5">
          <div className="text-[11px] font-mono text-slate-500 uppercase tracking-wider mb-3 px-3">Navigation</div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link 
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold transition-all ${isActive ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'text-slate-400 hover:text-white hover:bg-slate-800/60'}`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-6 border-t border-slate-800 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold text-xs">
              {user?.email?.[0].toUpperCase() || 'S'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-white truncate">{user?.email}</div>
              <div className="text-[10px] text-emerald-400 font-mono">Student Account</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/" className="flex-1 px-3 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl flex items-center justify-center gap-1.5 transition-colors">
              <Home className="w-3.5 h-3.5" />
              <span>Main Site</span>
            </Link>
            <button 
              onClick={handleSignOut}
              className="p-2 text-slate-400 hover:text-rose-400 transition-colors rounded-xl bg-slate-800 hover:bg-slate-700"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-20 px-6 sm:px-8 border-b border-slate-800 bg-slate-900/40 flex items-center justify-between">
          <div className="flex items-center gap-3 md:hidden">
            <Link to="/" className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white">
              <GraduationCap className="w-4 h-4" />
            </Link>
            <span className="font-bold text-white text-sm">Student Portal</span>
          </div>
          <h1 className="hidden md:block text-lg font-bold text-white">Student Dashboard</h1>
          <div className="flex items-center gap-3">
            {role === 'admin' && (
              <Link to="/admin" className="px-3.5 py-2 text-xs font-semibold bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 rounded-xl flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5" />
                <span>Admin</span>
              </Link>
            )}
            <button 
              onClick={handleSignOut}
              className="md:hidden p-2 text-slate-400 hover:text-rose-400 rounded-xl bg-slate-800"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Mobile Navigation Bar */}
        <div className="flex md:hidden items-center gap-1 overflow-x-auto p-3 bg-slate-900 border-b border-slate-800">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link 
                key={item.path}
                to={item.path}
                className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap ${isActive ? 'bg-emerald-600 text-white' : 'text-slate-400 bg-slate-950'}`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <main className="flex-1 p-4 sm:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
