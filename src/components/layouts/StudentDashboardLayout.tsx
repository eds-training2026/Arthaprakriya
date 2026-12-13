import React, { useEffect, useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Bookmark,
  MessageSquare,
  Bell,
  Settings,
  LogOut,
  Home,
  GraduationCap,
  Shield,
  AlertTriangle,
  Save,
  ArrowRight,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabaseClient';

export const StudentDashboardLayout: React.FC = () => {
  const { user, role, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [checkingProfile, setCheckingProfile] = useState(true);
  const [profileIncomplete, setProfileIncomplete] = useState(false);
  const [missingFields, setMissingFields] = useState<string[]>([]);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [interest, setInterest] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [showWelcome, setShowWelcome] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('ap_welcome_dismissed') !== '1';
    } catch {
      return true;
    }
  });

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

  useEffect(() => {
    let active = true;

    async function checkStudentProfile() {
      if (!user) return;
      try {
        setCheckingProfile(true);
        const { data, error } = await supabase
          .from('profiles')
          .select('id, full_name, email, phone, city, interest')
          .eq('id', user.id)
          .maybeSingle();

        if (!active) return;

        if (error) {
          console.warn('Profile completeness check warning:', error.message);
          setProfileIncomplete(false);
          return;
        }

        const currentName = (data?.full_name || user.user_metadata?.full_name || '').trim();
        const currentPhone = (data?.phone || '').trim();
        const currentCity = (data?.city || '').trim();
        const currentInterest = (data?.interest || '').trim();

        setFullName(currentName);
        setPhone(currentPhone);
        setCity(currentCity);
        setInterest(currentInterest);

        const missing: string[] = [];
        if (!currentName) missing.push('Full Name');
        if (!currentPhone) missing.push('Phone Number');
        if (!currentCity) missing.push('City');
        if (!currentInterest) missing.push('Interest');

        setMissingFields(missing);
        setProfileIncomplete(missing.length > 0);
      } catch {
        if (active) setProfileIncomplete(false);
      } finally {
        if (active) setCheckingProfile(false);
      }
    }

    checkStudentProfile();
    return () => {
      active = false;
    };
  }, [user, location.pathname]);

  const handleSavePopupProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const trimmedName = fullName.trim();
    const trimmedPhone = phone.trim();
    const trimmedCity = city.trim();
    const trimmedInterest = interest.trim();

    if (!trimmedName || !trimmedPhone || !trimmedCity || !trimmedInterest) {
      setProfileError('Please fill in Name, Phone, City, and Interest to continue.');
      return;
    }

    try {
      setSavingProfile(true);
      setProfileError(null);

      const updates = {
        full_name: trimmedName,
        email: user.email || null,
        phone: trimmedPhone,
        city: trimmedCity,
        interest: trimmedInterest,
      };

      const { data: updatedRow, error: updateError } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', user.id)
        .select('id')
        .maybeSingle();

      if (updateError) throw updateError;

      if (!updatedRow) {
        const { error: insertError } = await supabase
          .from('profiles')
          .insert({ id: user.id, ...updates });
        if (insertError) throw insertError;
      }

      setMissingFields([]);
      setProfileIncomplete(false);
    } catch (err: any) {
      setProfileError(err.message || 'Failed to save profile details');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSignOut = async () => {
    setMobileMenuOpen(false);
    await signOut();
    navigate('/');
  };

  const navItems = [
    { label: 'My Enquiries', path: '/dashboard/enquiries', icon: MessageSquare },
    { label: 'Notifications', path: '/dashboard/notifications', icon: Bell },
    { label: 'Saved Colleges', path: '/dashboard/saved-colleges', icon: Bookmark },
    { label: 'Profile', path: '/dashboard/profile', icon: Settings },
  ];

  const activeNavLabel = navItems.find((item) => item.path === location.pathname)?.label || 'Portal';
  const showProfilePopup = !checkingProfile && profileIncomplete && location.pathname !== '/dashboard/profile';
  const displayName =
    fullName.trim() ||
    (user?.user_metadata?.full_name as string | undefined)?.trim() ||
    user?.email?.split('@')[0] ||
    'User';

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
            <GraduationCap className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <span className="text-sm font-bold text-[#000000] block leading-tight">Portal</span>
            <span className="text-[11px] text-[#DC2626] font-medium uppercase tracking-[0.1em]">Arthaprakriya</span>
          </div>
        </div>

        <nav aria-label="Portal navigation" className="flex-1 p-5 space-y-1 overflow-y-auto">
          <div className="text-[11px] font-semibold text-[#4B5563] uppercase tracking-[0.12em] mb-3 px-3">
            Navigation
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
              {displayName[0]?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-[#000000] truncate">{user?.email}</div>
              <div className="text-[11px] text-[#4B5563]">User Account</div>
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
              to="/"
              aria-label="Go to Arthaprakriya home"
              className="w-9 h-9 bg-[#000000] text-[#FFFFFF] flex items-center justify-center shrink-0"
            >
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
            </Link>
            <div className="min-w-0">
              <span className="font-bold text-[#000000] text-sm tracking-tight block truncate">
                {activeNavLabel}
              </span>
              <span className="text-[10px] text-[#DC2626] font-semibold uppercase tracking-[0.08em] block truncate">
                Portal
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
              Welcome, <strong className="text-[#000000] font-semibold">{displayName}</strong>
            </span>
            {role === 'admin' && (
              <Link
                to="/admin"
                className="min-h-[40px] px-3 sm:px-3.5 py-2 text-xs font-medium bg-[#000000] text-[#FFFFFF] hover:bg-[#DC2626] transition-colors flex items-center gap-1.5"
              >
                <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Admin</span>
              </Link>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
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
              aria-label="Portal mobile navigation"
              className="bg-[#F5F5F5] border-b-2 border-[#000000] p-4 flex flex-col gap-3 max-h-full overflow-y-auto"
            >
              <div className="flex items-center gap-3 p-3 bg-[#FFFFFF] border border-[#E5E7EB]">
                <div className="w-9 h-9 bg-[#000000] text-[#FFFFFF] flex items-center justify-center font-bold text-xs shrink-0">
                  {displayName[0]?.toUpperCase() || 'U'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-[#000000] truncate">{user?.email}</div>
                  <div className="text-[11px] text-[#4B5563]">User Account</div>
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
              aria-label="Close navigation menu backdrop"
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
                    Welcome back, {displayName}!
                  </p>
                  <p className="text-xs text-[#4B5563]">
                    You are signed in to your Arthaprakriya portal. Manage your enquiries, notifications, saved colleges, and profile here.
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

      {/* Centered Missing Profile Details Popup */}
      {showProfilePopup && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="complete-profile-title"
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="bg-[#FFFFFF] border-2 border-[#000000] max-w-lg w-full p-6 sm:p-8 flex flex-col gap-6 my-8">
            <div className="flex items-start gap-4 border-b border-[#E5E7EB] pb-5">
              <div className="w-11 h-11 bg-[#DC2626] text-[#FFFFFF] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1">
                <span className="eyebrow text-xs uppercase tracking-[0.12em]">Profile Data Missing</span>
                <h2 id="complete-profile-title" className="text-xl font-bold text-[#000000]">
                  Complete Your Profile
                </h2>
                <p className="text-xs text-[#4B5563] leading-relaxed">
                  Your profile is missing required details ({missingFields.join(', ')}). Fill in the form below or open Profile Settings to continue.
                </p>
              </div>
            </div>

            {profileError && (
              <div role="alert" className="p-3 bg-[#FEF2F2] border border-[#DC2626] text-[#DC2626] text-xs font-medium">
                {profileError}
              </div>
            )}

            <form onSubmit={handleSavePopupProfile} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="popup-fullname" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000]">
                  Full Name *
                </label>
                <input
                  id="popup-fullname"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-4 py-2.5 text-sm text-[#000000] placeholder:text-[#6B7280] focus:outline-none focus:border-[#000000]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="popup-phone" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000]">
                    Phone Number *
                  </label>
                  <input
                    id="popup-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-4 py-2.5 text-sm text-[#000000] placeholder:text-[#6B7280] focus:outline-none focus:border-[#000000]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="popup-city" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000]">
                    City *
                  </label>
                  <input
                    id="popup-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Bengaluru"
                    className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-4 py-2.5 text-sm text-[#000000] placeholder:text-[#6B7280] focus:outline-none focus:border-[#000000]"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="popup-interest" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000]">
                  Academic Interest *
                </label>
                <input
                  id="popup-interest"
                  type="text"
                  required
                  value={interest}
                  onChange={(e) => setInterest(e.target.value)}
                  placeholder="Engineering, MBA, Medical, Data Science"
                  className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-4 py-2.5 text-sm text-[#000000] placeholder:text-[#6B7280] focus:outline-none focus:border-[#000000]"
                />
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-[#E5E7EB]">
                <button
                  type="button"
                  onClick={() => navigate('/dashboard/profile')}
                  className="button button--outline min-h-[44px] px-4 py-2.5 text-xs flex items-center justify-center gap-2"
                >
                  <Settings className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Open Profile</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="button min-h-[44px] px-5 py-2.5 text-xs flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{savingProfile ? 'Saving...' : 'Save Profile'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
