import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  LogOut,
  Mail,
  Menu,
  Phone,
  PhoneCall,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSiteSettings } from '../../hooks/useSiteSettings';
import { supabase } from '../../lib/supabaseClient';

interface ProgramItem {
  id: string;
  name: string;
  category: string;
  sort_order: number;
  isFallback?: boolean;
}

const FALLBACK_PROGRAMS: ProgramItem[] = [
  { id: 'eng-btech', name: 'B.Tech', category: 'Engineering', sort_order: 1, isFallback: true },
  { id: 'eng-mtech', name: 'M.Tech', category: 'Engineering', sort_order: 2, isFallback: true },
  { id: 'mgmt-mba', name: 'MBA', category: 'Management', sort_order: 3, isFallback: true },
  { id: 'mgmt-bba', name: 'BBA', category: 'Management', sort_order: 4, isFallback: true },
  { id: 'med-mbbs', name: 'MBBS', category: 'Medical', sort_order: 5, isFallback: true },
  { id: 'med-bds', name: 'BDS', category: 'Medical', sort_order: 6, isFallback: true },
  { id: 'med-bams', name: 'BAMS', category: 'Medical', sort_order: 7, isFallback: true },
  { id: 'pharm-bpharm', name: 'B.Pharm', category: 'Pharmacy', sort_order: 8, isFallback: true },
  { id: 'pharm-dpharm', name: 'D.Pharm', category: 'Pharmacy', sort_order: 9, isFallback: true },
];

interface NavNotification {
  id: string;
  title: string;
  body?: string | null;
  created_at?: string | null;
}

type DesktopDropdownKey = 'courses' | 'colleges' | 'exams' | 'notifications' | 'user' | null;
type MobileSectionKey = 'courses' | 'colleges' | 'exams' | 'user' | null;

export const Navbar: React.FC = () => {
  const { session, user, role, loading: authLoading, signOut } = useAuth();
  const { dbSupport } = useSiteSettings();
  const location = useLocation();
  const navigate = useNavigate();

  const [scrolled, setScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<DesktopDropdownKey>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<MobileSectionKey>(null);

  const [programs, setPrograms] = useState<ProgramItem[]>([]);

  const [notifications, setNotifications] = useState<NavNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const [fullName, setFullName] = useState<string>('');

  const headerRef = useRef<HTMLElement | null>(null);
  const pointerDownRef = useRef(false);

  // Sticky scroll elevation
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    setMobileSection(null);
  }, [location.pathname, location.search]);

  // Lock page scroll while mobile menu is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileMenuOpen]);

  // Close dropdowns on outside click & Escape key
  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Load published programs quietly (needed columns only)
  useEffect(() => {
    let active = true;
    async function loadPrograms() {
      try {
        const { data, error } = await supabase
          .from('programs')
          .select('id, name, category, sort_order')
          .eq('is_published', true)
          .order('sort_order', { ascending: true });

        if (!active) return;
        if (!error && Array.isArray(data)) {
          setPrograms(data as ProgramItem[]);
        }
      } catch {
        // Quietly keep menu functional with fallback categories
      }
    }
    loadPrograms();
    return () => {
      active = false;
    };
  }, []);

  // Load user profile name + unread notifications count & latest 5 when logged in
  useEffect(() => {
    let active = true;

    if (!user) {
      setFullName('');
      setNotifications([]);
      setReadIds(new Set());
      setUnreadCount(0);
      return;
    }

    async function loadUserNavbarData() {
      try {
        const [profileRes, notifRes, readsRes] = await Promise.all([
          supabase.from('profiles').select('full_name').eq('id', user!.id).maybeSingle(),
          supabase
            .from('notifications')
            .select('id, title, body, created_at')
            .eq('is_published', true)
            .order('created_at', { ascending: false }),
          supabase.from('notification_reads').select('notification_id').eq('user_id', user!.id),
        ]);

        if (!active) return;

        if (!profileRes.error && profileRes.data?.full_name) {
          setFullName(String(profileRes.data.full_name));
        } else {
          const fallbackName =
            user?.user_metadata?.full_name ||
            user?.user_metadata?.name ||
            user?.email?.split('@')[0] ||
            'Account';
          setFullName(String(fallbackName));
        }

        const readSet = new Set<string>(
          !readsRes.error && Array.isArray(readsRes.data)
            ? readsRes.data.map((r: { notification_id: string | number }) => String(r.notification_id))
            : []
        );
        setReadIds(readSet);

        if (!notifRes.error && Array.isArray(notifRes.data)) {
          const rows = notifRes.data as NavNotification[];
          setNotifications(rows.slice(0, 5));
          const unread = rows.filter((n) => !readSet.has(String(n.id))).length;
          setUnreadCount(unread);
        }
      } catch {
        // Handle errors quietly; menu still works
      }
    }

    loadUserNavbarData();
    return () => {
      active = false;
    };
  }, [user]);

  const groupedPrograms = useMemo(() => {
    const sourceList = programs.length > 0 ? programs : FALLBACK_PROGRAMS;
    const groups = new Map<string, ProgramItem[]>();
    for (const p of sourceList) {
      const cat = p.category?.trim() || 'Other';
      const existing = groups.get(cat);
      if (existing) {
        existing.push(p);
      } else {
        groups.set(cat, [p]);
      }
    }
    return Array.from(groups.entries());
  }, [programs]);

  const handleMarkNotificationRead = async (notifId: string) => {
    if (!user || readIds.has(String(notifId))) return;
    setReadIds((prev) => new Set(prev).add(String(notifId)));
    setUnreadCount((prev) => Math.max(0, prev - 1));
    try {
      await supabase.from('notification_reads').insert({
        user_id: user.id,
        notification_id: notifId,
        read_at: new Date().toISOString(),
      });
    } catch {
      // Quietly ignore duplicate/permission failures
    }
  };

  const handleSignOut = async () => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    await signOut();
    navigate('/');
  };

  const openCallbackModal = () => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    window.dispatchEvent(new CustomEvent('open-callback-modal'));
  };

  const hasSupportStrip = Boolean(dbSupport.email || dbSupport.phone);

  const isCoursesRouteActive =
    location.pathname === '/colleges' && new URLSearchParams(location.search).has('program');

  const isCollegesRouteActive =
    location.pathname === '/compare' ||
    (location.pathname.startsWith('/colleges') && !new URLSearchParams(location.search).has('program'));

  const isExamsRouteActive = location.pathname.startsWith('/exams');

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap shrink-0 text-[13px] xl:text-sm font-medium py-1.5 border-b-2 transition-colors focus-visible:outline-2 focus-visible:outline-[#DC2626] focus-visible:outline-offset-4 ${
      isActive
        ? 'text-black border-[#DC2626]'
        : 'text-[#4B5563] border-transparent hover:text-[#DC2626]'
    }`;

  const dropdownButtonClass = (active: boolean) =>
    `whitespace-nowrap shrink-0 text-[13px] xl:text-sm font-medium py-1.5 border-b-2 inline-flex items-center gap-1 transition-colors focus-visible:outline-2 focus-visible:outline-[#DC2626] focus-visible:outline-offset-4 ${
      active
        ? 'text-black border-[#DC2626]'
        : 'text-[#4B5563] border-transparent hover:text-[#DC2626]'
    }`;

  const handleWrapperBlur = (key: DesktopDropdownKey) => (e: React.FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setOpenDropdown((prev) => (prev === key ? null : prev));
    }
  };

  const handleTriggerFocus = (key: DesktopDropdownKey) => () => {
    if (!pointerDownRef.current) {
      setOpenDropdown(key);
    }
  };

  const handleTriggerPointerDown = () => {
    pointerDownRef.current = true;
    window.setTimeout(() => {
      pointerDownRef.current = false;
    }, 200);
  };

  const toggleDropdownClick = (key: DesktopDropdownKey) => () => {
    setOpenDropdown((prev) => (prev === key ? null : key));
  };

  const dashboardPath = role === 'admin' ? '/admin' : '/dashboard';
  const displayName = fullName || user?.email?.split('@')[0] || 'Account';

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-40 bg-white border-b border-[#E5E7EB] transition-shadow duration-150 ${
        scrolled ? 'shadow-sm' : ''
      }`}
    >
      {/* Top Support Strip — hidden when both keys are missing in site_settings */}
      {hasSupportStrip && (
        <div className="bg-black text-white text-[11px] sm:text-xs border-b border-black">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-8 flex items-center justify-between gap-4">
            <div className="min-w-0">
              {dbSupport.email && (
                <a
                  href={`mailto:${dbSupport.email}`}
                  className="inline-flex items-center gap-1.5 text-white hover:text-[#DC2626] transition-colors truncate focus-visible:outline-2 focus-visible:outline-[#DC2626] focus-visible:outline-offset-2"
                >
                  <Mail className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span className="truncate">{dbSupport.email}</span>
                </a>
              )}
            </div>
            <div className="shrink-0">
              {dbSupport.phone && (
                <a
                  href={`tel:${dbSupport.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-1.5 text-white hover:text-[#DC2626] transition-colors tabular-nums focus-visible:outline-2 focus-visible:outline-[#DC2626] focus-visible:outline-offset-2"
                >
                  <Phone className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>{dbSupport.phone}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Navigation Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-3">
        {/* Placeholder Text Brand Logo */}
        <Link
          to="/"
          className="text-lg sm:text-xl font-bold tracking-tight text-black hover:text-[#DC2626] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#DC2626] focus-visible:outline-offset-4"
        >
          Arthaprakriya
        </Link>

        {/* Desktop Primary Menu */}
        <nav className="hidden lg:flex items-center gap-3 xl:gap-5" aria-label="Main navigation">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>

          <NavLink to="/about" className={navLinkClass}>
            About Us
          </NavLink>

          {/* All Courses Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setOpenDropdown('courses')}
            onMouseLeave={() => setOpenDropdown((prev) => (prev === 'courses' ? null : prev))}
            onBlur={handleWrapperBlur('courses')}
          >
            <button
              type="button"
              id="nav-courses-button"
              aria-expanded={openDropdown === 'courses'}
              aria-controls="nav-courses-menu"
              onMouseDown={handleTriggerPointerDown}
              onFocus={handleTriggerFocus('courses')}
              onClick={toggleDropdownClick('courses')}
              className={dropdownButtonClass(isCoursesRouteActive || openDropdown === 'courses')}
            >
              <span>All Courses</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  openDropdown === 'courses' ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {openDropdown === 'courses' && (
              <div
                id="nav-courses-menu"
                aria-labelledby="nav-courses-button"
                className="absolute left-0 top-full pt-2 z-50"
              >
                <div className="w-72 max-h-[70vh] overflow-y-auto bg-white border-2 border-black py-2 shadow-sm">
                  <div className="divide-y divide-[#E5E7EB]">
                    {groupedPrograms.map(([category, items]) => (
                      <div key={category} className="py-2 px-4">
                        <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#4B5563] mb-1.5">
                          {category}
                        </div>
                        <ul className="space-y-0.5">
                          {items.map((prog) => (
                            <li key={prog.id}>
                              <Link
                                to={
                                  prog.isFallback
                                    ? `/colleges?category=${encodeURIComponent(prog.category)}`
                                    : `/colleges?program=${encodeURIComponent(prog.id)}`
                                }
                                onClick={() => setOpenDropdown(null)}
                                className="block py-1.5 text-xs font-medium text-black hover:text-[#DC2626] transition-colors focus-visible:outline-2 focus-visible:outline-[#DC2626]"
                              >
                                {prog.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Colleges Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setOpenDropdown('colleges')}
            onMouseLeave={() => setOpenDropdown((prev) => (prev === 'colleges' ? null : prev))}
            onBlur={handleWrapperBlur('colleges')}
          >
            <button
              type="button"
              id="nav-colleges-button"
              aria-expanded={openDropdown === 'colleges'}
              aria-controls="nav-colleges-menu"
              onMouseDown={handleTriggerPointerDown}
              onFocus={handleTriggerFocus('colleges')}
              onClick={toggleDropdownClick('colleges')}
              className={dropdownButtonClass(isCollegesRouteActive || openDropdown === 'colleges')}
            >
              <span>Colleges</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  openDropdown === 'colleges' ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {openDropdown === 'colleges' && (
              <div
                id="nav-colleges-menu"
                aria-labelledby="nav-colleges-button"
                className="absolute left-0 top-full pt-2 z-50"
              >
                <div className="w-56 bg-white border-2 border-black py-1.5 shadow-sm">
                  <Link
                    to="/colleges?sort=rank"
                    onClick={() => setOpenDropdown(null)}
                    className="block px-4 py-2.5 text-xs font-medium text-black hover:bg-[#F5F5F5] hover:text-[#DC2626] transition-colors focus-visible:outline-2 focus-visible:outline-[#DC2626]"
                  >
                    Top Ranked Colleges
                  </Link>
                  <Link
                    to="/colleges?view=state"
                    onClick={() => setOpenDropdown(null)}
                    className="block px-4 py-2.5 text-xs font-medium text-black hover:bg-[#F5F5F5] hover:text-[#DC2626] transition-colors focus-visible:outline-2 focus-visible:outline-[#DC2626]"
                  >
                    State-wise Colleges
                  </Link>
                  <Link
                    to="/compare"
                    onClick={() => setOpenDropdown(null)}
                    className="block px-4 py-2.5 text-xs font-medium text-black hover:bg-[#F5F5F5] hover:text-[#DC2626] border-t border-[#E5E7EB] transition-colors focus-visible:outline-2 focus-visible:outline-[#DC2626]"
                  >
                    Compare Colleges
                  </Link>
                </div>
              </div>
            )}
          </div>

          <NavLink to="/counsellors" className={navLinkClass}>
            Counsellors
          </NavLink>

          <NavLink to="/blogs" className={navLinkClass}>
            Blogs
          </NavLink>

          {/* Exams Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setOpenDropdown('exams')}
            onMouseLeave={() => setOpenDropdown((prev) => (prev === 'exams' ? null : prev))}
            onBlur={handleWrapperBlur('exams')}
          >
            <button
              type="button"
              id="nav-exams-button"
              aria-expanded={openDropdown === 'exams'}
              aria-controls="nav-exams-menu"
              onMouseDown={handleTriggerPointerDown}
              onFocus={handleTriggerFocus('exams')}
              onClick={toggleDropdownClick('exams')}
              className={dropdownButtonClass(isExamsRouteActive || openDropdown === 'exams')}
            >
              <span>Exams</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  openDropdown === 'exams' ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {openDropdown === 'exams' && (
              <div
                id="nav-exams-menu"
                aria-labelledby="nav-exams-button"
                className="absolute left-0 top-full pt-2 z-50"
              >
                <div className="w-56 bg-white border-2 border-black py-1.5 shadow-sm">
                  <Link
                    to="/exams/results"
                    onClick={() => setOpenDropdown(null)}
                    className="block px-4 py-2.5 text-xs font-medium text-black hover:bg-[#F5F5F5] hover:text-[#DC2626] transition-colors focus-visible:outline-2 focus-visible:outline-[#DC2626]"
                  >
                    Results
                  </Link>
                  <Link
                    to="/exams/alerts"
                    onClick={() => setOpenDropdown(null)}
                    className="block px-4 py-2.5 text-xs font-medium text-black hover:bg-[#F5F5F5] hover:text-[#DC2626] transition-colors focus-visible:outline-2 focus-visible:outline-[#DC2626]"
                  >
                    Admission Alerts
                  </Link>
                  <Link
                    to="/exams/mock-sessions"
                    onClick={() => setOpenDropdown(null)}
                    className="block px-4 py-2.5 text-xs font-medium text-black hover:bg-[#F5F5F5] hover:text-[#DC2626] transition-colors focus-visible:outline-2 focus-visible:outline-[#DC2626]"
                  >
                    Mock GD/PI Sessions
                  </Link>
                  <Link
                    to="/exams"
                    onClick={() => setOpenDropdown(null)}
                    className="block px-4 py-2.5 text-xs font-semibold text-black hover:bg-[#F5F5F5] hover:text-[#DC2626] border-t border-[#E5E7EB] transition-colors focus-visible:outline-2 focus-visible:outline-[#DC2626]"
                  >
                    Exam Info
                  </Link>
                </div>
              </div>
            )}
          </div>

          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>
        </nav>

        {/* Right Side Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {authLoading ? (
            <div className="flex items-center gap-2" aria-label="Loading account menu">
              <div className="h-10 w-10 bg-[#F5F5F5] border border-[#E5E7EB] animate-pulse" />
              <div className="hidden sm:block h-10 w-24 bg-[#F5F5F5] border border-[#E5E7EB] animate-pulse" />
            </div>
          ) : session ? (
            <>
              {/* Logged-in Notification Bell */}
              <div
                className="relative"
                onBlur={handleWrapperBlur('notifications')}
              >
                <button
                  type="button"
                  id="nav-notifications-button"
                  onClick={() =>
                    setOpenDropdown((prev) => (prev === 'notifications' ? null : 'notifications'))
                  }
                  aria-label={
                    unreadCount > 0
                      ? `Notifications, ${unreadCount} unread`
                      : 'Notifications'
                  }
                  aria-expanded={openDropdown === 'notifications'}
                  aria-controls="nav-notifications-menu"
                  className="relative min-h-[40px] min-w-[40px] p-2 border border-[#E5E7EB] bg-white text-black hover:bg-[#F5F5F5] hover:border-black transition-colors flex items-center justify-center focus-visible:outline-2 focus-visible:outline-[#DC2626] focus-visible:outline-offset-2"
                >
                  <Bell className="w-4 h-4" aria-hidden="true" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-[#DC2626] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </button>

                {openDropdown === 'notifications' && (
                  <div
                    id="nav-notifications-menu"
                    role="region"
                    aria-label="Latest notifications"
                    className="fixed sm:absolute right-3 sm:right-0 left-3 sm:left-auto top-[72px] sm:top-full sm:mt-2 sm:w-80 bg-white border-2 border-black z-50 shadow-sm"
                  >
                    <div className="px-4 py-3 border-b border-[#E5E7EB] bg-[#F5F5F5] flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-black">
                        Notifications
                      </span>
                      <Link
                        to="/dashboard/notifications"
                        onClick={() => setOpenDropdown(null)}
                        className="text-xs font-semibold text-[#DC2626] hover:underline focus-visible:outline-2 focus-visible:outline-[#DC2626]"
                      >
                        View all
                      </Link>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-[#E5E7EB]">
                      {notifications.length === 0 ? (
                        <div className="p-4 text-xs text-[#4B5563]">
                          No notifications right now.
                        </div>
                      ) : (
                        notifications.map((n) => {
                          const isRead = readIds.has(String(n.id));
                          return (
                            <button
                              key={n.id}
                              type="button"
                              onClick={() => handleMarkNotificationRead(String(n.id))}
                              className={`w-full text-left p-3.5 text-xs transition-colors block focus-visible:outline-2 focus-visible:outline-[#DC2626] ${
                                isRead
                                  ? 'bg-white text-[#4B5563]'
                                  : 'bg-[#FAFAFA] text-black hover:bg-[#F5F5F5]'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span className="font-semibold text-black leading-snug">{n.title}</span>
                                {!isRead && (
                                  <span
                                    className="w-2 h-2 bg-[#DC2626] shrink-0 mt-1"
                                    aria-label="Unread"
                                  />
                                )}
                              </div>
                              {n.body && (
                                <p className="text-[11px] text-[#4B5563] mt-1 line-clamp-2">
                                  {n.body}
                                </p>
                              )}
                              {n.created_at && (
                                <span className="text-[10px] text-[#6B7280] block mt-1 tabular-nums">
                                  {new Date(n.created_at).toLocaleDateString()}
                                </span>
                              )}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Desktop User Account Dropdown */}
              <div
                className="relative hidden lg:block"
                onMouseEnter={() => setOpenDropdown('user')}
                onMouseLeave={() => setOpenDropdown((prev) => (prev === 'user' ? null : prev))}
                onBlur={handleWrapperBlur('user')}
              >
                <button
                  type="button"
                  id="nav-user-button"
                  aria-expanded={openDropdown === 'user'}
                  aria-controls="nav-user-menu"
                  onMouseDown={handleTriggerPointerDown}
                  onFocus={handleTriggerFocus('user')}
                  onClick={toggleDropdownClick('user')}
                  className="min-h-[40px] px-3 py-1.5 border border-black bg-white text-black hover:bg-[#F5F5F5] transition-colors inline-flex items-center gap-1.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-[#DC2626] focus-visible:outline-offset-2"
                >
                  <UserIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="max-w-[110px] xl:max-w-[150px] truncate">{displayName}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${
                      openDropdown === 'user' ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {openDropdown === 'user' && (
                  <div
                    id="nav-user-menu"
                    aria-labelledby="nav-user-button"
                    className="absolute right-0 top-full pt-2 z-50"
                  >
                    <div className="w-52 bg-white border-2 border-black py-1.5 shadow-sm">
                      <Link
                        to={dashboardPath}
                        onClick={() => setOpenDropdown(null)}
                        className="block px-4 py-2.5 text-xs font-semibold text-black hover:bg-[#F5F5F5] hover:text-[#DC2626] transition-colors focus-visible:outline-2 focus-visible:outline-[#DC2626]"
                      >
                        {role === 'admin' ? 'Admin' : 'Portal'}
                      </Link>
                      <Link
                        to="/dashboard/profile"
                        onClick={() => setOpenDropdown(null)}
                        className="block px-4 py-2.5 text-xs font-medium text-black hover:bg-[#F5F5F5] hover:text-[#DC2626] transition-colors focus-visible:outline-2 focus-visible:outline-[#DC2626]"
                      >
                        Profile
                      </Link>
                      <Link
                        to="/dashboard/saved-colleges"
                        onClick={() => setOpenDropdown(null)}
                        className="block px-4 py-2.5 text-xs font-medium text-black hover:bg-[#F5F5F5] hover:text-[#DC2626] transition-colors focus-visible:outline-2 focus-visible:outline-[#DC2626]"
                      >
                        Saved Colleges
                      </Link>
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="w-full text-left px-4 py-2.5 text-xs font-medium text-[#DC2626] hover:bg-[#F5F5F5] border-t border-[#E5E7EB] flex items-center gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-[#DC2626]"
                      >
                        <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <Link
              to="/login"
              className="hidden sm:inline-flex items-center justify-center min-h-[40px] px-3.5 py-2 border border-black bg-white text-black text-xs font-semibold hover:bg-black hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#DC2626] focus-visible:outline-offset-2"
            >
              Login
            </Link>
          )}

          {/* Desktop / Tablet Get Free Counselling CTA */}
          <button
            type="button"
            onClick={openCallbackModal}
            className="hidden lg:inline-flex items-center gap-1.5 min-h-[40px] px-3 xl:px-4 py-2 bg-[#DC2626] border border-[#DC2626] text-white text-xs font-semibold hover:bg-black hover:border-black transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#DC2626] focus-visible:outline-offset-2"
          >
            <PhoneCall className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Get Free Counselling</span>
          </button>

          {/* Mobile Hamburger Button (< 1024px) */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
            className="lg:hidden min-h-[44px] min-w-[44px] p-2 border border-black bg-white text-black hover:bg-[#DC2626] hover:text-white hover:border-[#DC2626] transition-colors flex items-center justify-center focus-visible:outline-2 focus-visible:outline-[#DC2626] focus-visible:outline-offset-2"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Full-Height Mobile Menu (< 1024px) */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
          className="lg:hidden fixed inset-0 z-50 bg-white flex flex-col h-[100dvh]"
        >
          {/* Mobile Drawer Top Bar */}
          <div className="px-4 sm:px-6 h-16 border-b border-[#E5E7EB] flex items-center justify-between shrink-0 bg-white">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="text-lg font-bold tracking-tight text-black focus-visible:outline-2 focus-visible:outline-[#DC2626]"
            >
              Arthaprakriya
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="min-h-[44px] min-w-[44px] p-2 border border-black bg-white text-black hover:bg-[#DC2626] hover:text-white hover:border-[#DC2626] transition-colors flex items-center justify-center focus-visible:outline-2 focus-visible:outline-[#DC2626]"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* Scrollable Mobile Nav Items */}
          <nav
            className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 flex flex-col divide-y divide-[#E5E7EB]"
            aria-label="Mobile navigation"
          >
            <NavLink
              to="/"
              end
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `py-3.5 text-sm font-medium min-h-[44px] flex items-center justify-between ${
                  isActive ? 'text-[#DC2626] font-semibold' : 'text-black'
                }`
              }
            >
              Home
            </NavLink>

            <NavLink
              to="/about"
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `py-3.5 text-sm font-medium min-h-[44px] flex items-center justify-between ${
                  isActive ? 'text-[#DC2626] font-semibold' : 'text-black'
                }`
              }
            >
              About Us
            </NavLink>

            {/* Mobile All Courses Accordion */}
            <div>
              <button
                type="button"
                aria-expanded={mobileSection === 'courses'}
                aria-controls="mobile-courses-panel"
                onClick={() =>
                  setMobileSection((prev) => (prev === 'courses' ? null : 'courses'))
                }
                className={`w-full py-3.5 text-sm font-medium min-h-[44px] flex items-center justify-between text-left ${
                  isCoursesRouteActive ? 'text-[#DC2626] font-semibold' : 'text-black'
                }`}
              >
                <span>All Courses</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-150 ${
                    mobileSection === 'courses' ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {mobileSection === 'courses' && (
                <div id="mobile-courses-panel" className="pb-3 pl-3 space-y-3 bg-[#F5F5F5] p-3 mb-2 border border-[#E5E7EB]">
                  {groupedPrograms.map(([category, items]) => (
                    <div key={category}>
                      <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#4B5563] mb-1">
                        {category}
                      </div>
                      <ul className="space-y-1">
                        {items.map((prog) => (
                          <li key={prog.id}>
                            <Link
                              to={
                                prog.isFallback
                                  ? `/colleges?category=${encodeURIComponent(prog.category)}`
                                  : `/colleges?program=${encodeURIComponent(prog.id)}`
                              }
                              onClick={() => setMobileMenuOpen(false)}
                              className="block py-1.5 text-xs font-medium text-black hover:text-[#DC2626]"
                            >
                              {prog.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Mobile Colleges Accordion */}
            <div>
              <button
                type="button"
                aria-expanded={mobileSection === 'colleges'}
                aria-controls="mobile-colleges-panel"
                onClick={() =>
                  setMobileSection((prev) => (prev === 'colleges' ? null : 'colleges'))
                }
                className={`w-full py-3.5 text-sm font-medium min-h-[44px] flex items-center justify-between text-left ${
                  isCollegesRouteActive ? 'text-[#DC2626] font-semibold' : 'text-black'
                }`}
              >
                <span>Colleges</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-150 ${
                    mobileSection === 'colleges' ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {mobileSection === 'colleges' && (
                <div id="mobile-colleges-panel" className="bg-[#F5F5F5] p-3 mb-2 border border-[#E5E7EB] space-y-1">
                  <Link
                    to="/colleges?sort=rank"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-2 text-xs font-medium text-black hover:text-[#DC2626]"
                  >
                    Top Ranked Colleges
                  </Link>
                  <Link
                    to="/colleges?view=state"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-2 text-xs font-medium text-black hover:text-[#DC2626]"
                  >
                    State-wise Colleges
                  </Link>
                  <Link
                    to="/compare"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-2 text-xs font-medium text-black hover:text-[#DC2626]"
                  >
                    Compare Colleges
                  </Link>
                </div>
              )}
            </div>

            <NavLink
              to="/counsellors"
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `py-3.5 text-sm font-medium min-h-[44px] flex items-center justify-between ${
                  isActive ? 'text-[#DC2626] font-semibold' : 'text-black'
                }`
              }
            >
              Counsellors
            </NavLink>

            <NavLink
              to="/blogs"
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `py-3.5 text-sm font-medium min-h-[44px] flex items-center justify-between ${
                  isActive ? 'text-[#DC2626] font-semibold' : 'text-black'
                }`
              }
            >
              Blogs
            </NavLink>

            {/* Mobile Exams Accordion */}
            <div>
              <button
                type="button"
                aria-expanded={mobileSection === 'exams'}
                aria-controls="mobile-exams-panel"
                onClick={() =>
                  setMobileSection((prev) => (prev === 'exams' ? null : 'exams'))
                }
                className={`w-full py-3.5 text-sm font-medium min-h-[44px] flex items-center justify-between text-left ${
                  isExamsRouteActive ? 'text-[#DC2626] font-semibold' : 'text-black'
                }`}
              >
                <span>Exams</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-150 ${
                    mobileSection === 'exams' ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {mobileSection === 'exams' && (
                <div id="mobile-exams-panel" className="bg-[#F5F5F5] p-3 mb-2 border border-[#E5E7EB] space-y-1">
                  <Link
                    to="/exams/results"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-2 text-xs font-medium text-black hover:text-[#DC2626]"
                  >
                    Results
                  </Link>
                  <Link
                    to="/exams/alerts"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-2 text-xs font-medium text-black hover:text-[#DC2626]"
                  >
                    Admission Alerts
                  </Link>
                  <Link
                    to="/exams/mock-sessions"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-2 text-xs font-medium text-black hover:text-[#DC2626]"
                  >
                    Mock GD/PI Sessions
                  </Link>
                  <Link
                    to="/exams"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-2 text-xs font-semibold text-black hover:text-[#DC2626]"
                  >
                    Exam Info
                  </Link>
                </div>
              )}
            </div>

            <NavLink
              to="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `py-3.5 text-sm font-medium min-h-[44px] flex items-center justify-between ${
                  isActive ? 'text-[#DC2626] font-semibold' : 'text-black'
                }`
              }
            >
              Contact
            </NavLink>

            {/* Mobile Account Section */}
            {!authLoading && session ? (
              <div>
                <button
                  type="button"
                  aria-expanded={mobileSection === 'user'}
                  aria-controls="mobile-user-panel"
                  onClick={() =>
                    setMobileSection((prev) => (prev === 'user' ? null : 'user'))
                  }
                  className="w-full py-3.5 text-sm font-semibold min-h-[44px] flex items-center justify-between text-left text-black"
                >
                  <span className="inline-flex items-center gap-2 truncate">
                    <UserIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{displayName}</span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
                      mobileSection === 'user' ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {mobileSection === 'user' && (
                  <div id="mobile-user-panel" className="bg-[#F5F5F5] p-3 mb-2 border border-[#E5E7EB] space-y-1">
                    <Link
                      to={dashboardPath}
                      onClick={() => setMobileMenuOpen(false)}
                      className="block py-2 text-xs font-semibold text-black hover:text-[#DC2626]"
                    >
                      {role === 'admin' ? 'Admin' : 'Portal'}
                    </Link>
                    <Link
                      to="/dashboard/profile"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block py-2 text-xs font-medium text-black hover:text-[#DC2626]"
                    >
                      Profile
                    </Link>
                    <Link
                      to="/dashboard/saved-colleges"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block py-2 text-xs font-medium text-black hover:text-[#DC2626]"
                    >
                      Saved Colleges
                    </Link>
                    <Link
                      to="/dashboard/notifications"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block py-2 text-xs font-medium text-black hover:text-[#DC2626]"
                    >
                      Notifications {unreadCount > 0 ? `(${unreadCount})` : ''}
                    </Link>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="w-full text-left py-2 text-xs font-semibold text-[#DC2626] flex items-center gap-2"
                    >
                      <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
            ) : !authLoading ? (
              <div className="pt-4">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="button button--outline w-full min-h-[44px] text-xs font-semibold"
                >
                  Login
                </Link>
              </div>
            ) : null}
          </nav>

          {/* Bottom Sticky Full-Width CTA */}
          <div className="p-4 sm:px-6 border-t border-[#E5E7EB] bg-white shrink-0">
            <button
              type="button"
              onClick={openCallbackModal}
              className="w-full min-h-[48px] bg-[#DC2626] text-white text-sm font-semibold hover:bg-black transition-colors flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-[#DC2626] focus-visible:outline-offset-2"
            >
              <PhoneCall className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Get Free Counselling</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
