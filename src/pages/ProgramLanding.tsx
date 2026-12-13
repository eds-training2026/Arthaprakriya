import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Building2 } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { AdmissionGuidanceForm } from '../components/common/ApplyModal';

export const ProgramLanding: React.FC = () => {
  const { category } = useParams();
  const decodedCategory = category ? decodeURIComponent(category) : 'All Programs';

  const [programs, setPrograms] = useState<any[]>([]);
  const [matchingColleges, setMatchingColleges] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadProgramData() {
      try {
        setLoading(true);
        const { data: progData } = await supabase
          .from('programs')
          .select('*')
          .eq('is_published', true)
          .ilike('category', decodedCategory)
          .order('sort_order', { ascending: true });

        if (!active) return;
        const progs = progData || [];
        setPrograms(progs);

        const progIds = progs.map((p: any) => p.id);
        if (progIds.length > 0) {
          const { data: cpData } = await supabase
            .from('college_programs')
            .select('college_id, program_id, total_fees, colleges(*), programs(*)')
            .in('program_id', progIds);

          if (active && cpData) {
            const seen = new Set<string>();
            const list: any[] = [];
            cpData.forEach((row: any) => {
              const col = row.colleges;
              if (col && col.is_published !== false && !seen.has(String(col.id))) {
                seen.add(String(col.id));
                list.push({ college: col, sampleProgram: row });
              }
            });
            setMatchingColleges(list);
          }
        } else {
          const { data: colFallback } = await supabase
            .from('colleges')
            .select('*')
            .eq('is_published', true)
            .ilike('category', `%${decodedCategory.split(' ')[0]}%`)
            .limit(6);
          if (active && colFallback) {
            setMatchingColleges(colFallback.map((c: any) => ({ college: c, sampleProgram: null })));
          }
        }
      } catch {
        // ignore if tables not yet provisioned
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProgramData();
    return () => {
      active = false;
    };
  }, [decodedCategory]);

  return (
    <div className="bg-white text-black">
      <section className="max-w-6xl mx-auto px-4 sm:px-8 py-12 sm:py-16 flex flex-col gap-5 border-b border-[#E5E7EB]">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#4B5563] hover:text-[#DC2626] w-fit min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Home</span>
        </Link>
        <div className="grid grid-cols-12 gap-8 items-end">
          <div className="col-span-12 md:col-span-8 flex flex-col gap-3">
            <span className="eyebrow text-xs uppercase tracking-wider">Program Stream</span>
            <h1>{decodedCategory}</h1>
            <p className="lead max-w-2xl">
              Explore accredited degrees, eligibility pathways, and verified partner colleges offering {decodedCategory} programs.
            </p>
          </div>
          <div className="col-span-12 md:col-span-4 flex md:justify-end">
            <Link
              to={`/colleges?category=${encodeURIComponent(decodedCategory)}`}
              className="button text-xs min-h-[44px]"
            >
              <span>Filter Colleges in {decodedCategory}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="swiss-grid">
        <div className="aside flex flex-col gap-2">
          <span className="eyebrow text-xs uppercase tracking-wider">Degrees Covered</span>
          <h2 className="text-2xl font-bold text-black">Available Programs</h2>
          <p className="text-sm text-[#4B5563]">
            Published degree tracks under {decodedCategory}.
          </p>
        </div>

        <div className="main">
          {loading ? (
            <div className="py-8 text-sm text-[#4B5563]">Loading programs...</div>
          ) : programs.length === 0 ? (
            <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-6 text-sm text-[#4B5563]">
              No programs published under {decodedCategory} yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {programs.map((prog) => (
                <div key={prog.id} className="bg-white border border-[#E5E7EB] p-5 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-black">{prog.name}</h3>
                    {prog.level && (
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#DC2626]">
                        {prog.level}
                      </span>
                    )}
                  </div>
                  {prog.description && (
                    <p className="text-xs text-[#4B5563] leading-relaxed">{prog.description}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="swiss-grid bg-[#F5F5F5]">
        <div className="aside flex flex-col gap-2">
          <span className="eyebrow text-xs uppercase tracking-wider">Partner Institutions</span>
          <h2 className="text-2xl font-bold text-black">Offering Colleges</h2>
        </div>

        <div className="main">
          {matchingColleges.length === 0 ? (
            <div className="bg-white border border-[#E5E7EB] p-6 text-sm text-[#4B5563]">
              Use the guidance form below to get a custom shortlist of {decodedCategory} colleges.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {matchingColleges.map(({ college, sampleProgram }) => (
                <Link
                  key={college.id}
                  to={`/colleges/${college.id}`}
                  className="bg-white border border-[#E5E7EB] hover:border-black p-5 flex flex-col justify-between gap-3 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-[#F5F5F5] border border-[#E5E7EB] flex items-center justify-center shrink-0">
                      <Building2 className="w-4 h-4 text-black" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-black">{college.name}</h3>
                      <span className="text-xs text-[#4B5563] block">
                        {[college.city, college.state].filter(Boolean).join(', ') || college.location}
                      </span>
                      {sampleProgram?.programs?.name && (
                        <span className="text-[11px] font-medium text-[#DC2626] mt-1 block">
                          Offers {sampleProgram.programs.name}
                          {sampleProgram.total_fees
                            ? ` · ₹${Number(sampleProgram.total_fees).toLocaleString('en-IN')}`
                            : ''}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="swiss-grid">
        <div className="aside flex flex-col gap-2">
          <span className="eyebrow text-xs uppercase tracking-wider">Personalized Support</span>
          <h2 className="text-2xl font-bold text-black">Request {decodedCategory} Guidance</h2>
          <p className="text-sm text-[#4B5563]">
            Submit your details for eligibility checks, entrance cutoff projections, and fee comparisons.
          </p>
        </div>

        <div className="main bg-[#F5F5F5] border border-[#E5E7EB] p-6 sm:p-8">
          <AdmissionGuidanceForm
            source="course_page"
            title={`${decodedCategory} Admission Guidance`}
          />
        </div>
      </section>
    </div>
  );
};
