import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { QuickQuestionsPopup } from '../common/QuickQuestionsPopup';

export const UserLayout: React.FC = () => {
  const { session, role, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const navLinkClass = (path: string) =>
    `whitespace-nowrap shrink-0 text-sm font-medium transition-colors py-1 border-b-2 ${
      location.pathname === path
        ? 'text-black border-[#DC2626]'
        : 'text-[#4B5563] border-transparent hover:text-[#DC2626]'
    }`;

  return (
    <div className="min-h-screen bg-white text-black flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#E5E7EB]">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 sm:h-20 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark */}
          <Link
            to="/"
            className="text-lg sm:text-xl font-bold tracking-tight text-black hover:text-[#DC2626] transition-colors whitespace-nowrap shrink-0"
          >
            Arthaprakriya
          </Link>

          {/* Zone 2: Navigation Links */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Main navigation">
            {session ? (
              <>
                <Link to="/" className={navLinkClass('/')}>Home</Link>
                <Link to="/consultancy" className={navLinkClass('/consultancy')}>Education Guidance</Link>
                <Link to="/colleges" className={navLinkClass('/colleges')}>Colleges</Link>
                <Link to="/institute" className={navLinkClass('/institute')}>Online Institute</Link>
                <Link to="/courses" className={navLinkClass('/courses')}>Courses</Link>
                <Link to="/contact" className={navLinkClass('/contact')}>Contact</Link>
              </>
            ) : (
              <>
                <Link to="/consultancy" className={navLinkClass('/consultancy')}>Education Guidance</Link>
                <Link to="/institute" className={navLinkClass('/institute')}>Online Institute</Link>
                <Link to="/contact" className={navLinkClass('/contact')}>Contact</Link>
              </>
            )}
          </nav>

          {/* Zone 3: Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            {session ? (
              <div className="flex items-center gap-2">
                {role === 'admin' ? (
                  <Link
                    to="/admin"
                    className="button text-xs py-2 px-4 whitespace-nowrap shrink-0"
                  >
                    Admin Panel
                  </Link>
                ) : (
                  <Link
                    to="/dashboard"
                    className="button text-xs py-2 px-4 whitespace-nowrap shrink-0"
                  >
                    Dashboard
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleSignOut}
                  aria-label="Sign out"
                  title="Sign out"
                  className="p-2.5 border border-[#E5E7EB] text-black hover:bg-[#DC2626] hover:text-white hover:border-[#DC2626] transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to="/login"
                  className="button button--outline text-xs py-2 px-4 whitespace-nowrap shrink-0"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="button text-xs py-2 px-4 whitespace-nowrap shrink-0"
                >
                  Sign Up
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 border border-black text-black hover:bg-[#DC2626] hover:text-white hover:border-[#DC2626] transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <nav
            className="md:hidden border-t border-[#E5E7EB] bg-[#F5F5F5] px-4 py-4 flex flex-col gap-1 text-sm font-medium"
            aria-label="Mobile navigation"
          >
            {session ? (
              <>
                <Link to="/" onClick={() => setMobileMenuOpen(false)} className="px-3 py-3 border-b border-[#E5E7EB] text-black hover:text-[#DC2626] min-h-[44px] flex items-center">Home</Link>
                <Link to="/consultancy" onClick={() => setMobileMenuOpen(false)} className="px-3 py-3 border-b border-[#E5E7EB] text-black hover:text-[#DC2626] min-h-[44px] flex items-center">Education Guidance</Link>
                <Link to="/colleges" onClick={() => setMobileMenuOpen(false)} className="px-3 py-3 border-b border-[#E5E7EB] text-black hover:text-[#DC2626] min-h-[44px] flex items-center">Colleges</Link>
                <Link to="/institute" onClick={() => setMobileMenuOpen(false)} className="px-3 py-3 border-b border-[#E5E7EB] text-black hover:text-[#DC2626] min-h-[44px] flex items-center">Online Institute</Link>
                <Link to="/courses" onClick={() => setMobileMenuOpen(false)} className="px-3 py-3 border-b border-[#E5E7EB] text-black hover:text-[#DC2626] min-h-[44px] flex items-center">Courses</Link>
                <Link to="/contact" onClick={() => setMobileMenuOpen(false)} className="px-3 py-3 text-black hover:text-[#DC2626] min-h-[44px] flex items-center">Contact</Link>
              </>
            ) : (
              <>
                <Link to="/consultancy" onClick={() => setMobileMenuOpen(false)} className="px-3 py-3 border-b border-[#E5E7EB] text-black hover:text-[#DC2626] min-h-[44px] flex items-center">Education Guidance</Link>
                <Link to="/institute" onClick={() => setMobileMenuOpen(false)} className="px-3 py-3 border-b border-[#E5E7EB] text-black hover:text-[#DC2626] min-h-[44px] flex items-center">Online Institute</Link>
                <Link to="/contact" onClick={() => setMobileMenuOpen(false)} className="px-3 py-3 text-black hover:text-[#DC2626] min-h-[44px] flex items-center">Contact</Link>
                <div className="grid grid-cols-2 gap-3 pt-3 mt-1 border-t border-[#E5E7EB]">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="button button--outline text-xs min-h-[44px]"
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMobileMenuOpen(false)}
                    className="button text-xs min-h-[44px]"
                  >
                    Sign Up
                  </Link>
                </div>
              </>
            )}
          </nav>
        )}
      </header>

      {/* First-Visit / First-Login Quick Questions Popup */}
      <QuickQuestionsPopup />

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-[#F5F5F5] border-t border-[#E5E7EB] text-[#4B5563]">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-12 grid grid-cols-12 gap-8">
          <div className="col-span-12 md:col-span-5 flex flex-col gap-3">
            <span className="text-base font-bold text-black tracking-tight">Arthaprakriya</span>
            <p className="text-sm text-[#4B5563] leading-relaxed max-w-sm">
              Advisors & Academy Portal connecting students with verified partner colleges, entrance guidance, and certified programs.
            </p>
          </div>
          <div className="col-span-6 md:col-span-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-black mb-3">Explore</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/consultancy" className="hover:text-[#DC2626] transition-colors">Education Guidance</Link></li>
              <li><Link to="/colleges" className="hover:text-[#DC2626] transition-colors">Partner Colleges</Link></li>
              <li><Link to="/institute" className="hover:text-[#DC2626] transition-colors">Online Institute</Link></li>
              <li><Link to="/courses" className="hover:text-[#DC2626] transition-colors">Courses</Link></li>
              <li><Link to="/about" className="hover:text-[#DC2626] transition-colors">About Us</Link></li>
            </ul>
          </div>
          <div className="col-span-6 md:col-span-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-black mb-3">Account & Support</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/contact" className="hover:text-[#DC2626] transition-colors">Contact Us</Link></li>
              <li><Link to="/login" className="hover:text-[#DC2626] transition-colors">Student Login</Link></li>
              <li><Link to="/signup" className="hover:text-[#DC2626] transition-colors">Sign Up</Link></li>
              <li><Link to="/admin/login" className="hover:text-[#DC2626] transition-colors">Admin Login</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-[#E5E7EB]">
          <div className="max-w-6xl mx-auto px-4 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#4B5563]">
            <span>© 2026 Arthaprakriya. All rights reserved.</span>
            <span>Education Guidance & Online Institute</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
