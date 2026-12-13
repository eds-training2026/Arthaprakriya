import React from 'react';

export const About: React.FC = () => {
  return (
    <div className="bg-white text-black">
      <section className="max-w-6xl mx-auto px-4 sm:px-8 py-12 sm:py-16 grid grid-cols-12 gap-8">
        <div className="col-span-12 md:col-span-8 flex flex-col gap-4">
          <span className="eyebrow text-xs uppercase tracking-wider">About Arthaprakriya</span>
          <h1>Transforming Global Higher Education</h1>
          <p className="lead max-w-2xl">
            Arthaprakriya is an educational advisory and training ecosystem connecting ambitious students with accredited institutions and career-accelerating courses.
          </p>
        </div>
      </section>

      <section className="swiss-grid">
        <div className="aside">
          <span className="eyebrow text-xs uppercase tracking-wider">Principles</span>
          <h2 className="text-2xl font-bold tracking-tight text-black mt-2">Standards & Commitments</h2>
        </div>
        <div className="main grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-6 flex flex-col gap-2">
            <span className="eyebrow text-xs tabular-nums">01</span>
            <h3 className="font-bold text-black text-base">Accredited Excellence</h3>
            <p className="text-sm text-[#4B5563] leading-relaxed">
              All partner institutions meet rigorous international academic quality standards.
            </p>
          </div>
          <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-6 flex flex-col gap-2">
            <span className="eyebrow text-xs tabular-nums">02</span>
            <h3 className="font-bold text-black text-base">Expert Mentorship</h3>
            <p className="text-sm text-[#4B5563] leading-relaxed">
              Learn directly from industry leaders and distinguished university professors.
            </p>
          </div>
          <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-6 flex flex-col gap-2">
            <span className="eyebrow text-xs tabular-nums">03</span>
            <h3 className="font-bold text-black text-base">Global Community</h3>
            <p className="text-sm text-[#4B5563] leading-relaxed">
              Join a thriving network of over 45,000 students across 60 countries.
            </p>
          </div>
          <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-6 flex flex-col gap-2">
            <span className="eyebrow text-xs tabular-nums">04</span>
            <h3 className="font-bold text-black text-base">Secure Platform</h3>
            <p className="text-sm text-[#4B5563] leading-relaxed">
              Built with secure Supabase authentication and role-based portals.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
