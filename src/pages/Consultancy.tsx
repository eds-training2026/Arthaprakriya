import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { StickyHorizontalGallery } from '../components/common/StickyHorizontalGallery';

const FALLBACK_EXAMS = [
  { id: '1', name: 'JEE Main & Advanced', category: 'Engineering', description: 'National engineering entrance preparation and counseling support.' },
  { id: '2', name: 'CAT & GMAT', category: 'Management', description: 'IIM and global MBA admissions strategy, SOPs, and interview prep.' },
  { id: '3', name: 'GRE / IELTS / TOEFL', category: 'International', description: 'Score planning, university shortlisting, and visa documentation.' },
];

const ADMISSIONS_FAQS = [
  {
    question: 'What happens during the free profile evaluation?',
    answer:
      'An academic advisor reviews your marks, entrance exam scores, budget, and preferred location to prepare a tailored shortlist of partner colleges and suitable scholarship pathways.',
  },
  {
    question: 'Do you assist with both Indian and international admissions?',
    answer:
      'Yes. Our counseling desk covers national entrance counseling rounds (Engineering, Management, Medical) as well as international university applications and student visa documentation.',
  },
  {
    question: 'Are SOP reviews and scholarship applications included?',
    answer:
      'Yes. Advisors guide your Statement of Purpose drafts, recommendation letter structure, and merit-based financial aid submissions before application deadlines.',
  },
  {
    question: 'How soon will an advisor respond after I submit an enquiry?',
    answer:
      'Enquiries and callback requests are reviewed by our admissions desk within 1 business day (Monday to Saturday).',
  },
];

export const Consultancy: React.FC = () => {
  const [exams, setExams] = useState<any[]>(FALLBACK_EXAMS);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  useEffect(() => {
    async function loadExams() {
      try {
        const { data, error } = await supabase.from('entrance_exams').select('*').limit(6);
        if (!error && data && data.length > 0) {
          setExams(data);
        }
      } catch {
        // Keep fallback exams
      }
    }
    loadExams();
  }, []);

  return (
    <div className="bg-white text-black">
      {/* Header Band */}
      <section className="max-w-6xl mx-auto px-4 sm:px-8 py-12 sm:py-16 grid grid-cols-12 gap-8 items-end">
        <div className="col-span-12 md:col-span-8 flex flex-col gap-4">
          <span className="eyebrow text-xs uppercase tracking-wider">Admissions Consultancy</span>
          <h1>Personalized College &amp; Career Guidance</h1>
          <p className="lead max-w-2xl">
            From shortlisting accredited universities to entrance exam planning, scholarship applications, and final enrollment, our advisors guide every step.
          </p>
        </div>

        <div className="col-span-12 md:col-span-4 flex flex-col sm:flex-row md:flex-col gap-3">
          <Link to="/contact#callback" className="button text-sm min-h-[44px]">
            <span>Book Free Profile Evaluation</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
          <Link to="/colleges" className="button button--outline text-sm min-h-[44px]">
            Browse Partner Colleges
          </Link>
        </div>
      </section>

      {/* Advisory Pillars */}
      <section className="swiss-grid">
        <div className="aside flex flex-col gap-2">
          <span className="eyebrow text-xs uppercase tracking-wider">Process</span>
          <h2 className="text-2xl font-bold tracking-tight text-black">Advisory Framework</h2>
          <p className="text-sm text-[#4B5563]">
            Concrete deliverables at each stage so students and parents always know what comes next.
          </p>
        </div>
        <div className="main grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-6 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-3">
              <span className="eyebrow text-xs tabular-nums">01</span>
              <h3 className="text-base font-bold text-black">Profile Evaluation &amp; Shortlisting</h3>
              <p className="text-sm text-[#4B5563] leading-relaxed">
                One-on-one counseling to match your academic background, budget, and career goals with top institutions.
              </p>
            </div>
            <ul className="pt-3 border-t border-[#E5E7EB] space-y-1.5 text-xs text-black font-medium">
              <li>• Curated shortlist of target colleges</li>
              <li>• Eligibility &amp; fee comparison</li>
            </ul>
          </div>

          <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-6 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-3">
              <span className="eyebrow text-xs tabular-nums">02</span>
              <h3 className="text-base font-bold text-black">Applications, SOP &amp; Scholarships</h3>
              <p className="text-sm text-[#4B5563] leading-relaxed">
                Structured review of statements of purpose, recommendation letters, and merit-based financial aid filings.
              </p>
            </div>
            <ul className="pt-3 border-t border-[#E5E7EB] space-y-1.5 text-xs text-black font-medium">
              <li>• SOP &amp; essay feedback rounds</li>
              <li>• Scholarship &amp; aid checklist</li>
            </ul>
          </div>

          <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-6 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-3">
              <span className="eyebrow text-xs tabular-nums">03</span>
              <h3 className="text-base font-bold text-black">Seat Allotment &amp; Onboarding</h3>
              <p className="text-sm text-[#4B5563] leading-relaxed">
                Dedicated support through counseling rounds, document verification, and campus joining formalities.
              </p>
            </div>
            <ul className="pt-3 border-t border-[#E5E7EB] space-y-1.5 text-xs text-black font-medium">
              <li>• Counseling round tracking</li>
              <li>• Document &amp; visa readiness</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Sticky Horizontal Scroll Gallery */}
      <StickyHorizontalGallery />

      {/* Entrance Exams */}
      <section className="swiss-grid">
        <div className="aside flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-2">
            <span className="eyebrow text-xs uppercase tracking-wider">Exam Pathways</span>
            <h2 className="text-2xl font-bold tracking-tight text-black">Entrance Exam Guidance</h2>
          </div>
          <Link to="/contact" className="text-sm font-medium text-black underline underline-offset-4 hover:text-[#DC2626] w-fit">
            Ask an Advisor
          </Link>
        </div>

        <div className="main grid grid-cols-1 sm:grid-cols-3 gap-6">
          {exams.map((exam) => (
            <div key={exam.id || exam.name} className="bg-white border border-[#E5E7EB] p-6 flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-2">
                <span className="eyebrow text-xs uppercase tracking-wider">
                  {exam.category || 'Entrance Exam'}
                </span>
                <h3 className="text-base font-bold text-black">{exam.name || exam.title}</h3>
                <p className="text-sm text-[#4B5563] leading-relaxed">
                  {exam.description || 'Structured preparation roadmap and counseling guidance.'}
                </p>
              </div>
              <Link
                to="/contact#callback"
                className="text-xs font-semibold text-black underline underline-offset-4 hover:text-[#DC2626] w-fit pt-2"
              >
                Request Exam Guidance
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Admissions FAQ */}
      <section className="swiss-grid">
        <div className="aside flex flex-col gap-2">
          <span className="eyebrow text-xs uppercase tracking-wider">Common Questions</span>
          <h2 className="text-2xl font-bold tracking-tight text-black">Admissions FAQ</h2>
          <p className="text-sm text-[#4B5563]">
            Quick answers on how our academic guidance desk works for students and families.
          </p>
        </div>

        <div className="main flex flex-col border-t border-[#E5E7EB]">
          {ADMISSIONS_FAQS.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={faq.question} className="border-b border-[#E5E7EB]">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="w-full py-5 flex items-center justify-between gap-4 text-left min-h-[44px] hover:text-[#DC2626] transition-colors"
                >
                  <span className="text-sm sm:text-base font-bold text-black">{faq.question}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 text-black transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <p className="pb-5 text-sm text-[#4B5563] leading-relaxed pr-8">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="swiss-grid bg-[#F5F5F5]">
        <div className="main flex flex-col gap-2">
          <span className="eyebrow text-xs uppercase tracking-wider">Response Within 1 Business Day</span>
          <h3 className="text-2xl font-bold text-black">Talk to an Admissions Advisor</h3>
          <p className="text-sm text-[#4B5563]">
            Book a free callback or send your target colleges and exam scores to our counseling team.
          </p>
        </div>
        <div className="aside flex items-center md:justify-end">
          <Link to="/contact#callback" className="button text-sm min-h-[44px]">
            <span>Schedule Callback</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
};
