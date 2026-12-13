import React from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Shield,
  LayoutDashboard,
  Building2,
  BookOpen,
  Users,
  MessageSquare,
  Bell,
  Settings,
  LogOut,
  Home,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const AdminLayout: React.FC = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSignOut = async () => {
    await signOut();
    navigate('/admin/login');
  };

  const navItems = [
    { label: 'Admin Dashboard', path: '/admin', icon: LayoutDashboard },
    { label: 'Manage Colleges', path: '/admin/colleges', icon: Building2 },
    { label: 'Manage Courses', path: '/admin/courses', icon: BookOpen },
    { label: 'Manage Students', path: '/admin/students', icon: Users },
    { label: 'Enquiries & Callbacks', path: '/admin/enquiries', icon: MessageSquare },
    { label: 'Notifications', path: '/admin/notifications', icon: Bell },
    { label: 'Website Settings', path: '/admin/settings', icon: Settings },
  ];

  return (
    <div className="h-screen h-dvh overflow-hidden bg-[#FFFFFF] text-[#000000] flex">
      {/* Sidebar */}
      <aside className="w-64 h-full bg-[#F5F5F5] border-r border-[#E5E7EB] hidden md:flex flex-col shrink-0">
        <div className="h-20 shrink-0 px-6 flex items-center gap-3 border-b border-[#E5E7EB] bg-[#FFFFFF]">
          <div className="w-9 h-9 bg-[#000000] text-[#FFFFFF] flex items-center justify-center shrink-0">
            <Shield className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <span className="text-sm font-bold text-[#000000] block leading-tight">Admin Portal</span>
            <span className="text-[11px] text-[#DC2626] font-medium uppercase tracking-[0.1em]">Secure Access</span>
          </div>
        </div>

        <nav aria-label="Admin portal navigation" className="flex-1 p-5 space-y-1 overflow-y-auto">
          <div className="text-[11px] font-semibold text-[#4B5563] uppercase tracking-[0.12em] mb-3 px-3">
            Management
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 text-xs font-medium transition-colors border ${
                  isActive
                    ? 'bg-[#000000] text-[#FFFFFF] border-[#000000]'
                    : 'bg-transparent text-[#000000] border-transparent hover:bg-[#FFFFFF] hover:border-[#E5E7EB]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-5 shrink-0 border-t border-[#E5E7EB] bg-[#FFFFFF] flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#000000] text-[#FFFFFF] flex items-center justify-center font-bold text-xs shrink-0">
              {user?.email?.[0].toUpperCase() || 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-[#000000] truncate">{user?.email}</div>
              <div className="text-[11px] text-[#DC2626] font-medium">Administrator</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="flex-1 min-h-[40px] px-3 py-2 text-xs font-medium bg-[#FFFFFF] border border-[#000000] text-[#000000] hover:bg-[#DC2626] hover:border-[#DC2626] hover:text-[#FFFFFF] flex items-center justify-center gap-1.5 transition-colors"
            >
              <Home className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Main Site</span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              aria-label="Sign out"
              className="min-h-[40px] min-w-[40px] p-2 border border-[#E5E7EB] bg-[#FFFFFF] text-[#000000] hover:bg-[#DC2626] hover:border-[#DC2626] hover:text-[#FFFFFF] transition-colors flex items-center justify-center"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <header className="h-20 shrink-0 px-4 sm:px-8 border-b border-[#E5E7EB] bg-[#FFFFFF] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 md:hidden">
            <Link
              to="/"
              aria-label="Go to Arthaprakriya home"
              className="w-9 h-9 bg-[#000000] text-[#FFFFFF] flex items-center justify-center shrink-0"
            >
              <Shield className="w-4 h-4" aria-hidden="true" />
            </Link>
            <span className="font-bold text-[#000000] text-sm tracking-tight">Admin Portal</span>
          </div>
          <div className="hidden md:flex items-center gap-3">
            <span className="eyebrow text-xs uppercase tracking-[0.12em]">Arthaprakriya</span>
            <span className="text-[#E5E7EB]">/</span>
            <span className="text-sm font-bold text-[#000000]">Administrator Control Panel</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-xs font-semibold uppercase tracking-[0.08em] text-[#4B5563]">
              Role: Admin
            </div>
            <Link
              to="/"
              className="md:hidden min-h-[40px] px-3 py-2 text-xs font-medium border border-[#000000] text-[#000000] hover:bg-[#DC2626] hover:border-[#DC2626] hover:text-[#FFFFFF] transition-colors flex items-center"
            >
              Site
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              aria-label="Sign out"
              className="md:hidden min-h-[40px] min-w-[40px] p-2 border border-[#E5E7EB] text-[#000000] hover:bg-[#DC2626] hover:border-[#DC2626] hover:text-[#FFFFFF] transition-colors flex items-center justify-center"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Mobile Navigation Bar */}
        <nav aria-label="Admin mobile navigation" className="flex md:hidden shrink-0 items-center gap-1.5 overflow-x-auto p-3 bg-[#F5F5F5] border-b border-[#E5E7EB]">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`min-h-[40px] px-3.5 py-2 text-xs font-medium whitespace-nowrap flex items-center border transition-colors ${
                  isActive
                    ? 'bg-[#000000] text-[#FFFFFF] border-[#000000]'
                    : 'bg-[#FFFFFF] text-[#000000] border-[#E5E7EB] hover:border-[#000000]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <main className="flex-1 min-h-0 p-4 sm:p-8 lg:p-10 overflow-y-auto bg-[#FFFFFF]">
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
