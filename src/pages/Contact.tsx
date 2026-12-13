import React, { useEffect, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { EnquiryForm } from '../components/forms/EnquiryForm';
import { CallbackRequestForm } from '../components/forms/CallbackRequestForm';
import { isValidEmail, isValidPhone, useSiteSettings } from '../hooks/useSiteSettings';

export const Contact: React.FC = () => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const collegeId = searchParams.get('collegeId') || '';
  const courseId = searchParams.get('courseId') || '';
  const { settings } = useSiteSettings();

  const [activeTab, setActiveTab] = useState<'enquiry' | 'callback'>(
    location.hash === '#callback' && !collegeId && !courseId ? 'callback' : 'enquiry'
  );

  useEffect(() => {
    if (location.hash === '#callback' && !collegeId && !courseId) {
      setActiveTab('callback');
    }
  }, [location.hash, collegeId, courseId]);

  const hasValidEmail = isValidEmail(settings.support_email);
  const hasValidPhone = isValidPhone(settings.support_phone);
  const cleanPhone = (settings.support_phone || '').replace(/\s+/g, '');

  return (
    <div className="bg-white text-black">
      {/* Header & Direct Info */}
      <section className="max-w-6xl mx-auto px-4 sm:px-8 py-12 sm:py-16 grid grid-cols-12 gap-8 items-end">
        <div className="col-span-12 md:col-span-8 flex flex-col gap-4">
          <span className="eyebrow text-xs uppercase tracking-wider">Admissions &amp; Support Desk</span>
          <h1>We&apos;re Here to Help You Succeed</h1>
          <p className="lead max-w-2xl">
            Have questions about partner colleges, degree programs, or admissions? Submit a detailed enquiry or request a quick callback from our academic advisors.
          </p>
        </div>

        <aside className="col-span-12 md:col-span-4 bg-[#F5F5F5] border border-[#E5E7EB] p-6 flex flex-col gap-3 text-xs">
          {hasValidEmail && (
            <div>
              <span className="text-[#4B5563] block">Support Email</span>
              <a
                href={`mailto:${settings.support_email}`}
                className="font-bold text-black underline underline-offset-4 hover:text-[#DC2626] break-all"
              >
                {settings.support_email}
              </a>
            </div>
          )}
          {hasValidPhone && (
            <div className={hasValidEmail ? 'pt-2 border-t border-[#E5E7EB]' : ''}>
              <span className="text-[#4B5563] block">Support Phone</span>
              <a
                href={`tel:${cleanPhone}`}
                className="font-bold text-black underline underline-offset-4 hover:text-[#DC2626] tabular-nums"
              >
                {settings.support_phone}
              </a>
            </div>
          )}
          <div className={hasValidEmail || hasValidPhone ? 'pt-2 border-t border-[#E5E7EB]' : ''}>
            <span className="text-[#4B5563] block">Counseling Hours</span>
            <span className="font-bold text-black tabular-nums">Mon–Sat · 9:30 AM – 6:30 PM IST</span>
          </div>
          <div className="pt-2 border-t border-[#E5E7EB]">
            <span className="text-[#4B5563] block">Expected Response</span>
            <span className="font-bold text-[#DC2626]">Within 1 business day</span>
          </div>
          <div className="pt-2 border-t border-[#E5E7EB]">
            <span className="text-[#4B5563] block">Support Mode</span>
            <span className="font-bold text-black">{settings.office_address}</span>
          </div>
        </aside>
      </section>

      {/* Guided Form Tabs + What Happens Next */}
      <section className="swiss-grid">
        <div className="main flex flex-col gap-6">
          <div role="tablist" aria-label="Choose contact option" className="grid grid-cols-2 border border-[#000000]">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'enquiry'}
              onClick={() => setActiveTab('enquiry')}
              className={`min-h-[44px] px-4 py-3 text-xs sm:text-sm font-semibold transition-colors ${
                activeTab === 'enquiry'
                  ? 'bg-[#000000] text-[#FFFFFF]'
                  : 'bg-[#FFFFFF] text-[#000000] hover:bg-[#F5F5F5]'
              }`}
            >
              Send Detailed Enquiry
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'callback'}
              onClick={() => setActiveTab('callback')}
              className={`min-h-[44px] px-4 py-3 text-xs sm:text-sm font-semibold border-l border-[#000000] transition-colors ${
                activeTab === 'callback'
                  ? 'bg-[#000000] text-[#FFFFFF]'
                  : 'bg-[#FFFFFF] text-[#000000] hover:bg-[#F5F5F5]'
              }`}
            >
              Request Quick Callback
            </button>
          </div>

          <div id="callback" className="bg-[#F5F5F5] border border-[#E5E7EB] p-6 sm:p-8">
            {activeTab === 'enquiry' ? (
              <EnquiryForm defaultCollegeId={collegeId} defaultCourseId={courseId} />
            ) : (
              <CallbackRequestForm />
            )}
          </div>
        </div>

        <aside className="aside bg-[#F5F5F5] border border-[#E5E7EB] p-6 flex flex-col gap-5 h-fit">
          <div className="border-b border-[#E5E7EB] pb-3">
            <span className="eyebrow text-xs uppercase tracking-wider">What Happens Next</span>
            <h2 className="text-lg font-bold text-black mt-1">Our Response Process</h2>
          </div>

          <ol className="space-y-4 text-xs">
            <li className="flex items-start gap-3">
              <span className="eyebrow tabular-nums shrink-0">01.</span>
              <div>
                <strong className="text-black block">Advisor Assignment</strong>
                <span className="text-[#4B5563] leading-relaxed">
                  Your request is routed to a specialist matching your preferred college or course stream.
                </span>
              </div>
            </li>
            <li className="flex items-start gap-3 pt-3 border-t border-[#E5E7EB]">
              <span className="eyebrow tabular-nums shrink-0">02.</span>
              <div>
                <strong className="text-black block">Shortlist &amp; Syllabus Review</strong>
                <span className="text-[#4B5563] leading-relaxed">
                  We prepare eligibility checks, fee breakdowns, and upcoming intake deadlines before reaching out.
                </span>
              </div>
            </li>
            <li className="flex items-start gap-3 pt-3 border-t border-[#E5E7EB]">
              <span className="eyebrow tabular-nums shrink-0">03.</span>
              <div>
                <strong className="text-black block">1-on-1 Guidance Call</strong>
                <span className="text-[#4B5563] leading-relaxed">
                  Get clear answers on college admissions, entrance exams, scholarships, and seat allotment in a 15-minute call.
                </span>
              </div>
            </li>
          </ol>
        </aside>
      </section>
    </div>
  );
};
