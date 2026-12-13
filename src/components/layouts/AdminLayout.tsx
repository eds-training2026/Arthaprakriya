import React, { useEffect, useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Shield,
  LayoutDashboard,
  Building2,
  GraduationCap,
  Award,
  UserCheck,
  FileText,
  Calendar,
  Users,
  MessageSquare,
  Bell,
  Settings,
  LogOut,
  Home,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

import { supabase } from '../../lib/supabaseClient';

export const AdminLayout: React.FC = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [adminFullName, setAdminFullName] = useState('');
  const [showWelcome, setShowWelcome] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('ap_welcome_dismissed') !== '1';
    } catch {
      return true;
    }
  });

  useEffect(() => {
    let active = true;
    async function loadAdminName() {
      if (!user) return;
      const metaName = (user.user_metadata?.full_name as string | undefined)?.trim();
      if (metaName) {
        setAdminFullName(metaName);
        return;
      }
      const { data } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .maybeSingle();
      if (active && data?.full_name) {
        setAdminFullName(data.full_name.trim());
      }
    }
    loadAdminName();
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleSignOut = async () => {
    setMobileMenuOpen(false);
    await signOut();
    navigate('/admin/login');
  };

  const navItems = [
    { label: 'Overview', path: '/admin', icon: LayoutDashboard },
    { label: 'Manage Colleges', path: '/admin/colleges', icon: Building2 },
    { label: 'Degree Programs', path: '/admin/programs', icon: GraduationCap },
    { label: 'Partner Logos', path: '/admin/partners', icon: Award },
    { label: 'Counsellors', path: '/admin/counsellors', icon: UserCheck },
    { label: 'Exams & Updates', path: '/admin/exams', icon: Calendar },
    { label: 'Blog Posts', path: '/admin/blogs', icon: FileText },
    { label: 'Registered Users', path: '/admin/students', icon: Users },
    { label: 'Enquiries & Callbacks', path: '/admin/enquiries', icon: MessageSquare },
    { label: 'Notifications', path: '/admin/notifications', icon: Bell },
    { label: 'Website Settings', path: '/admin/settings', icon: Settings },
  ];

  const activeNavLabel = navItems.find((item) => item.path === location.pathname)?.label || 'Admin';
  const adminDisplayName = adminFullName || user?.email?.split('@')[0] || 'Admin';

  const handleDismissWelcome = () => {
    setShowWelcome(false);
    try {
      sessionStorage.setItem('ap_welcome_dismissed', '1');
    } catch {
      // ignore storage errors
    }
  };

  return (
    <div className="min-h-dvh md:h-dvh md:overflow-hidden bg-[#FFFFFF] text-[#000000] flex">
      {/* Desktop Sidebar */}
      <aside className="w-64 h-full bg-[#F5F5F5] border-r border-[#E5E7EB] hidden md:flex flex-col shrink-0">
        <div className="h-20 shrink-0 px-6 flex items-center gap-3 border-b border-[#E5E7EB] bg-[#FFFFFF]">
          <div className="w-9 h-9 bg-[#000000] text-[#FFFFFF] flex items-center justify-center shrink-0">
            <Shield className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <span className="text-sm font-bold text-[#000000] block leading-tight">Admin Portal</span>
            <span className="text-[11px] text-[#DC2626] font-medium uppercase tracking-[0.1em]">Arthaprakriya</span>
          </div>
        </div>

        <nav aria-label="Admin navigation" className="flex-1 p-5 space-y-1 overflow-y-auto">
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
                className={`flex items-center gap-3 px-4 py-2.5 text-xs font-medium transition-colors border ${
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
      <div className="flex-1 flex flex-col min-w-0 md:h-full md:overflow-hidden relative">
        <header className="fixed top-0 inset-x-0 md:static h-16 md:h-20 shrink-0 px-3 sm:px-8 border-b border-[#E5E7EB] bg-[#FFFFFF] flex items-center justify-between gap-3 z-40">
          <div className="flex items-center gap-2.5 md:hidden min-w-0">
            <Link
              to="/admin"
              aria-label="Go to Admin Dashboard"
              className="w-9 h-9 bg-[#000000] text-[#FFFFFF] flex items-center justify-center shrink-0"
            >
              <Shield className="w-4 h-4" aria-hidden="true" />
            </Link>
            <div className="min-w-0">
              <span className="font-bold text-[#000000] text-sm tracking-tight block truncate">
                {activeNavLabel}
              </span>
              <span className="text-[10px] text-[#DC2626] font-semibold uppercase tracking-[0.08em] block truncate">
                Admin Portal
              </span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-3 min-w-0">
            <span className="eyebrow text-xs uppercase tracking-[0.12em]">Arthaprakriya</span>
            <span className="text-[#E5E7EB]">/</span>
            <span className="text-sm font-bold text-[#000000] truncate">{activeNavLabel}</span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-xs font-medium text-[#4B5563] truncate max-w-[200px]">
              Welcome, <strong className="text-[#000000] font-semibold">{adminDisplayName}</strong>
            </span>
            <div className="hidden lg:block text-xs font-semibold uppercase tracking-[0.08em] text-[#4B5563]">
              Role: Admin
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close admin navigation menu' : 'Open admin navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden min-h-[44px] min-w-[44px] p-2 border border-[#000000] bg-[#FFFFFF] text-[#000000] hover:bg-[#DC2626] hover:border-[#DC2626] hover:text-[#FFFFFF] transition-colors flex items-center justify-center"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </header>
        <div className="h-16 md:hidden shrink-0" aria-hidden="true" />

        {/* Mobile 3-Bar Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden fixed inset-x-0 top-16 bottom-0 z-40 bg-black/50 flex flex-col">
            <nav
              aria-label="Admin mobile navigation"
              className="bg-[#F5F5F5] border-b-2 border-[#000000] p-4 flex flex-col gap-3 max-h-full overflow-y-auto"
            >
              <div className="flex items-center gap-3 p-3 bg-[#FFFFFF] border border-[#E5E7EB]">
                <div className="w-9 h-9 bg-[#000000] text-[#FFFFFF] flex items-center justify-center font-bold text-xs shrink-0">
                  {user?.email?.[0].toUpperCase() || 'A'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-[#000000] truncate">{user?.email}</div>
                  <div className="text-[11px] text-[#DC2626] font-medium">Administrator</div>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`min-h-[44px] px-4 py-2.5 text-xs font-medium flex items-center gap-3 border transition-colors ${
                        isActive
                          ? 'bg-[#000000] text-[#FFFFFF] border-[#000000]'
                          : 'bg-[#FFFFFF] text-[#000000] border-[#E5E7EB] hover:border-[#000000]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E5E7EB]">
                <Link
                  to="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-[44px] px-3 py-2 text-xs font-medium bg-[#FFFFFF] border border-[#000000] text-[#000000] hover:bg-[#DC2626] hover:border-[#DC2626] hover:text-[#FFFFFF] flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Home className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Main Site</span>
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="min-h-[44px] px-3 py-2 text-xs font-medium bg-[#000000] border border-[#000000] text-[#FFFFFF] hover:bg-[#DC2626] hover:border-[#DC2626] flex items-center justify-center gap-1.5 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>
            </nav>
            <button
              type="button"
              aria-label="Close admin navigation menu backdrop"
              onClick={() => setMobileMenuOpen(false)}
              className="flex-1 w-full cursor-default"
            />
          </div>
        )}

        <main className="flex-1 min-h-0 p-4 sm:p-8 lg:p-10 md:overflow-y-auto overflow-x-hidden bg-[#FFFFFF]">
          <div className="max-w-6xl mx-auto min-w-0 flex flex-col gap-6">
            {showWelcome && (
              <div
                role="status"
                className="bg-[#F5F5F5] border-2 border-[#000000] px-4 py-3.5 sm:px-5 sm:py-4 flex items-start justify-between gap-4"
              >
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="eyebrow text-[11px] uppercase tracking-[0.12em]">Welcome</span>
                  <p className="text-sm sm:text-base font-bold text-[#000000]">
                    Welcome back, {adminDisplayName}!
                  </p>
                  <p className="text-xs text-[#4B5563]">
                    You are signed in to the Admin Portal. Manage colleges, degree programs, enquiries, notifications, and settings.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDismissWelcome}
                  aria-label="Dismiss welcome message"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#000000] hover:bg-[#FFFFFF] hover:text-[#DC2626] border border-transparent hover:border-[#E5E7EB] transition-colors shrink-0"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
