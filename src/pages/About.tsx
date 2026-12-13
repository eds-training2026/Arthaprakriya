import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import aboutCampusHero from '../assets/images/about_campus_hero_1797168306648.jpg';

export const About: React.FC = () => {
  return (
    <div className="bg-white text-black">
      <section className="relative overflow-hidden bg-[#111111]">
        <img
          src={aboutCampusHero}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/70 to-black/45"
        />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-8 py-16 sm:py-24 grid grid-cols-12 gap-8">
          <div className="col-span-12 md:col-span-8 flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <span className="w-6 h-[2px] bg-[#DC2626] shrink-0" aria-hidden="true" />
              <span className="text-xs font-medium uppercase tracking-wider text-white">
                About Arthaprakriya
              </span>
            </div>
            <h1 className="text-white max-w-2xl">Transforming Higher Education Guidance</h1>
            <p className="text-base sm:text-lg text-neutral-200 max-w-2xl leading-relaxed">
              Arthaprakriya is an educational advisory platform connecting aspiring learners with verified partner colleges, degree programs, and experienced admissions counsellors.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/colleges"
                className="min-h-[44px] px-5 py-2.5 bg-[#DC2626] border border-[#DC2626] text-white text-xs sm:text-sm font-medium inline-flex items-center gap-2 hover:bg-white hover:text-black hover:border-white transition-colors"
              >
                <span>Explore Colleges</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/counsellors"
                className="min-h-[44px] px-5 py-2.5 bg-white text-black border border-white text-xs sm:text-sm font-medium inline-flex items-center gap-2 hover:bg-black hover:text-white hover:border-black transition-colors"
              >
                <span>Meet Counsellors</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="swiss-grid">
        <div className="aside">
          <span className="eyebrow text-xs uppercase tracking-wider">Principles</span>
          <h2 className="text-2xl font-bold tracking-tight text-black mt-2">Standards &amp; Commitments</h2>
        </div>
        <div className="main grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-6 flex flex-col gap-2">
            <span className="eyebrow text-xs tabular-nums">01</span>
            <h3 className="font-bold text-black text-base">Accredited Excellence</h3>
            <p className="text-sm text-[#4B5563] leading-relaxed">
              All partner institutions are evaluated against academic quality, approvals, and verified placement records.
            </p>
          </div>
          <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-6 flex flex-col gap-2">
            <span className="eyebrow text-xs tabular-nums">02</span>
            <h3 className="font-bold text-black text-base">Expert Mentorship</h3>
            <p className="text-sm text-[#4B5563] leading-relaxed">
              Receive one-on-one guidance from verified admissions counsellors tailored to your goals and profile.
            </p>
          </div>
          <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-6 flex flex-col gap-2">
            <span className="eyebrow text-xs tabular-nums">03</span>
            <h3 className="font-bold text-black text-base">Verified College Network</h3>
            <p className="text-sm text-[#4B5563] leading-relaxed">
              Compare institutions across key academic hubs with clear fees, eligibility, and program details.
            </p>
          </div>
          <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-6 flex flex-col gap-2">
            <span className="eyebrow text-xs tabular-nums">04</span>
            <h3 className="font-bold text-black text-base">Direct Admissions Support</h3>
            <p className="text-sm text-[#4B5563] leading-relaxed">
              Submit enquiries, track application updates, and receive timely exam and admission notifications.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
