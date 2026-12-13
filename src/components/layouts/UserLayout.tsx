import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { QuickQuestionsPopup } from '../common/QuickQuestionsPopup';
import { isValidEmail, isValidPhone, useSiteSettings } from '../../hooks/useSiteSettings';
import { Navbar } from './Navbar';

export const UserLayout: React.FC = () => {
  const { settings } = useSiteSettings();
  const hasPhone = isValidPhone(settings.support_phone);
  const hasEmail = isValidEmail(settings.support_email);

  return (
    <div className="min-h-screen bg-white text-black flex flex-col">
      <Navbar />

      {/* First-Visit / First-Login Quick Questions Popup */}
      <QuickQuestionsPopup />

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-[#F5F5F5] border-t border-[#E5E7EB] text-[#4B5563]">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-12 grid grid-cols-12 gap-8">
          <div className="col-span-12 md:col-span-4 flex flex-col gap-3">
            <span className="text-base font-bold text-black tracking-tight">
              {settings.site_name || 'Arthaprakriya'}
            </span>
            <p className="text-sm text-[#4B5563] leading-relaxed max-w-sm">
              Education consultancy and college discovery portal connecting students with verified partner colleges, degree programs, entrance guidance, and expert counsellors.
            </p>
            {(hasPhone || hasEmail) && (
              <div className="text-xs text-[#4B5563] space-y-1 pt-1">
                {hasPhone && (
                  <div>
                    Phone:{' '}
                    <a href={`tel:${settings.support_phone.replace(/\s+/g, '')}`} className="font-semibold text-black hover:text-[#DC2626]">
                      {settings.support_phone}
                    </a>
                  </div>
                )}
                {hasEmail && (
                  <div>
                    Email:{' '}
                    <a href={`mailto:${settings.support_email}`} className="font-semibold text-black hover:text-[#DC2626]">
                      {settings.support_email}
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="col-span-6 md:col-span-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-black mb-3">Discovery</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/colleges" className="hover:text-[#DC2626] transition-colors">Partner Colleges</Link></li>
              <li><Link to="/colleges?sort=rank" className="hover:text-[#DC2626] transition-colors">Top Ranked Colleges</Link></li>
              <li><Link to="/colleges?view=state" className="hover:text-[#DC2626] transition-colors">State-wise Colleges</Link></li>
              <li><Link to="/compare" className="hover:text-[#DC2626] transition-colors">Compare Colleges</Link></li>
              <li><Link to="/counsellors" className="hover:text-[#DC2626] transition-colors">Verified Counsellors</Link></li>
              <li><Link to="/consultancy" className="hover:text-[#DC2626] transition-colors">Education Guidance</Link></li>
            </ul>
          </div>
          <div className="col-span-6 md:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-black mb-3">Resources</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/exams" className="hover:text-[#DC2626] transition-colors">Entrance Exams</Link></li>
              <li><Link to="/exams/results" className="hover:text-[#DC2626] transition-colors">Exam Results</Link></li>
              <li><Link to="/exams/alerts" className="hover:text-[#DC2626] transition-colors">Admission Alerts</Link></li>
              <li><Link to="/exams/mock-sessions" className="hover:text-[#DC2626] transition-colors">Mock GD / PI</Link></li>
              <li><Link to="/blogs" className="hover:text-[#DC2626] transition-colors">Blogs</Link></li>
            </ul>
          </div>
          <div className="col-span-12 md:col-span-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-black mb-3">Account &amp; Support</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/contact" className="hover:text-[#DC2626] transition-colors">Contact Us</Link></li>
              <li><Link to="/about" className="hover:text-[#DC2626] transition-colors">About Us</Link></li>
              <li><Link to="/login" className="hover:text-[#DC2626] transition-colors">Login</Link></li>
              <li><Link to="/signup" className="hover:text-[#DC2626] transition-colors">Sign Up</Link></li>
              <li><Link to="/admin/login" className="hover:text-[#DC2626] transition-colors">Admin Login</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-[#E5E7EB]">
          <div className="max-w-6xl mx-auto px-4 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#4B5563]">
            <span>© {new Date().getFullYear()} {settings.site_name || 'Arthaprakriya'}. All rights reserved.</span>
            <span>{settings.office_address}</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
