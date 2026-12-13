import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, X, Scale, ArrowRight } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { useCompare } from '../context/CompareContext';
import { ApplyModal } from '../components/common/ApplyModal';

interface ComparedCollegeData {
  college: any;
  programs: any[];
}

export const CompareColleges: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { items, removeCompare } = useCompare();

  const [compared, setCompared] = useState<ComparedCollegeData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [applyTarget, setApplyTarget] = useState<{ id: string; name: string } | null>(null);

  const idsParam = searchParams.get('ids');
  const activeIds = idsParam
    ? idsParam
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 3)
    : items.map((i) => i.id).slice(0, 3);

  const idsKey = activeIds.join(',');

  useEffect(() => {
    let active = true;
    async function loadCompared() {
      if (activeIds.length === 0) {
        setCompared([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const [colRes, progRes] = await Promise.all([
          supabase.from('colleges').select('*').in('id', activeIds).eq('is_published', true),
          supabase
            .from('college_programs')
            .select('college_id, program_id, duration, total_fees, yearly_fees, total_seats, average_package, accepted_exams, programs(*)')
            .in('college_id', activeIds),
        ]);

        if (!active) return;

        const collegeMap = new Map<string, any>();
        (colRes.data || []).forEach((c: any) => collegeMap.set(String(c.id), c));

        const progMap = new Map<string, any[]>();
        (progRes.data || []).forEach((p: any) => {
          const k = String(p.college_id);
          const list = progMap.get(k) || [];
          list.push(p);
          progMap.set(k, list);
        });

        const ordered: ComparedCollegeData[] = activeIds
          .map((id) => {
            const col = collegeMap.get(String(id));
            if (!col) return null;
            return {
              college: col,
              programs: progMap.get(String(id)) || [],
            };
          })
          .filter(Boolean) as ComparedCollegeData[];

        setCompared(ordered);
      } catch {
        if (active) setCompared([]);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCompared();
    return () => {
      active = false;
    };
  }, [idsKey]);

  const formatLpa = (val: any) => (val != null && val !== '' ? `₹${val} LPA` : '—');
  const formatFees = (val: any) =>
    val != null && val !== '' && !Number.isNaN(Number(val))
      ? `₹${Number(val).toLocaleString('en-IN')}`
      : 'On request';

  return (
    <div className="bg-white text-black">
      <section className="max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-14 flex flex-col gap-4 border-b border-[#E5E7EB]">
        <Link
          to="/colleges"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#4B5563] hover:text-[#DC2626] w-fit min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Colleges Directory</span>
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="eyebrow text-xs uppercase tracking-wider">Side-by-Side Comparison</span>
            <h1>Compare Colleges ({compared.length}/3)</h1>
          </div>
          <Link to="/colleges" className="button button--outline text-xs min-h-[44px]">
            <span>Add / Change Colleges</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-8 py-10">
        {loading ? (
          <div className="py-16 text-center text-sm text-[#4B5563]">Loading comparison data...</div>
        ) : compared.length === 0 ? (
          <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-10 text-center flex flex-col items-center gap-4">
            <Scale className="w-8 h-8 text-[#DC2626]" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <h2 className="text-lg font-bold text-black">No Colleges Selected</h2>
              <p className="text-sm text-[#4B5563] max-w-md">
                Pick up to 3 partner colleges from the directory using the Compare button to see their rankings, packages, approvals, and program fees side-by-side.
              </p>
            </div>
            <Link to="/colleges" className="button text-xs min-h-[44px]">
              Browse Colleges
            </Link>
          </div>
        ) : (
          <>
            {/* Mobile Stacked Cards */}
            <div className="md:hidden space-y-6">
              {compared.map(({ college, programs }) => (
                <div key={college.id} className="border border-black bg-white p-5 flex flex-col gap-4">
                  <div className="flex items-start justify-between gap-3 border-b border-[#E5E7EB] pb-3">
                    <div>
                      <span className="eyebrow text-[11px] uppercase">{college.category || 'University'}</span>
                      <Link to={`/colleges/${college.id}`} className="block text-base font-bold text-black">
                        {college.name}
                      </Link>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeCompare(college.id)}
                      aria-label={`Remove ${college.name}`}
                      className="min-h-[40px] min-w-[40px] border border-[#E5E7EB] flex items-center justify-center text-[#4B5563] hover:text-[#DC2626]"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <dl className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <dt className="text-[#4B5563]">Type</dt>
                      <dd className="font-semibold text-black">{college.college_type || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-[#4B5563]">Location</dt>
                      <dd className="font-semibold text-black">
                        {[college.city, college.state].filter(Boolean).join(', ') || college.location || '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#4B5563]">Rank</dt>
                      <dd className="font-semibold text-black tabular-nums">
                        {college.rank_position ? `#${college.rank_position}` : '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#4B5563]">Est. Year</dt>
                      <dd className="font-semibold text-black tabular-nums">{college.established_year || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-[#4B5563]">Highest Pkg</dt>
                      <dd className="font-semibold text-black tabular-nums">{formatLpa(college.highest_package)}</dd>
                    </div>
                    <div>
                      <dt className="text-[#4B5563]">Average Pkg</dt>
                      <dd className="font-semibold text-black tabular-nums">{formatLpa(college.average_package)}</dd>
                    </div>
                    <div>
                      <dt className="text-[#4B5563]">Median Pkg</dt>
                      <dd className="font-semibold text-black tabular-nums">{formatLpa(college.median_package)}</dd>
                    </div>
                    <div>
                      <dt className="text-[#4B5563]">Approvals</dt>
                      <dd className="font-semibold text-black">{college.approvals || '—'}</dd>
                    </div>
                  </dl>

                  <div className="pt-3 border-t border-[#E5E7EB]">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#4B5563] block mb-2">
                      Programs Offered
                    </span>
                    {programs.length === 0 ? (
                      <span className="text-xs text-[#4B5563]">No program fees listed</span>
                    ) : (
                      <ul className="space-y-1.5 text-xs">
                        {programs.map((p) => (
                          <li key={`${p.college_id}-${p.program_id}`} className="flex justify-between gap-2">
                            <span className="font-medium text-black">{p.programs?.name}</span>
                            <span className="text-[#4B5563] tabular-nums">{formatFees(p.total_fees)}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setApplyTarget({ id: college.id, name: college.name })}
                    className="button text-xs min-h-[44px] w-full"
                  >
                    Apply Now
                  </button>
                </div>
              ))}
            </div>

            {/* Desktop Comparison Table */}
            <div className="hidden md:block overflow-x-auto border border-[#E5E7EB]">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F5F5F5] border-b border-[#E5E7EB]">
                    <th className="p-4 w-48 text-[11px] font-bold uppercase tracking-wider text-[#4B5563] align-top">
                      Parameter
                    </th>
                    {compared.map(({ college }) => (
                      <th key={college.id} className="p-4 border-l border-[#E5E7EB] align-top min-w-[220px]">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="eyebrow text-[11px] uppercase block mb-1">
                              {college.category || 'University'}
                            </span>
                            <Link
                              to={`/colleges/${college.id}`}
                              className="text-sm font-bold text-black hover:text-[#DC2626]"
                            >
                              {college.name}
                            </Link>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeCompare(college.id)}
                            aria-label={`Remove ${college.name}`}
                            className="p-1 border border-[#E5E7EB] bg-white text-[#4B5563] hover:text-[#DC2626]"
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  <tr>
                    <th className="p-4 font-semibold text-black bg-[#FAFAFA]">College Type</th>
                    {compared.map(({ college }) => (
                      <td key={college.id} className="p-4 border-l border-[#E5E7EB]">
                        {college.college_type || '—'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th className="p-4 font-semibold text-black bg-[#FAFAFA]">Location</th>
                    {compared.map(({ college }) => (
                      <td key={college.id} className="p-4 border-l border-[#E5E7EB]">
                        {[college.city, college.state].filter(Boolean).join(', ') || college.location || '—'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th className="p-4 font-semibold text-black bg-[#FAFAFA]">Rank Position</th>
                    {compared.map(({ college }) => (
                      <td key={college.id} className="p-4 border-l border-[#E5E7EB] font-bold tabular-nums">
                        {college.rank_position ? `#${college.rank_position}` : '—'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th className="p-4 font-semibold text-black bg-[#FAFAFA]">Established Year</th>
                    {compared.map(({ college }) => (
                      <td key={college.id} className="p-4 border-l border-[#E5E7EB] tabular-nums">
                        {college.established_year || '—'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th className="p-4 font-semibold text-black bg-[#FAFAFA]">Approvals &amp; NAAC</th>
                    {compared.map(({ college }) => (
                      <td key={college.id} className="p-4 border-l border-[#E5E7EB]">
                        {[college.approvals, college.naac_grade ? `NAAC ${college.naac_grade}` : '']
                          .filter(Boolean)
                          .join(' · ') || '—'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th className="p-4 font-semibold text-black bg-[#FAFAFA]">Highest Package</th>
                    {compared.map(({ college }) => (
                      <td key={college.id} className="p-4 border-l border-[#E5E7EB] font-bold text-black tabular-nums">
                        {formatLpa(college.highest_package)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th className="p-4 font-semibold text-black bg-[#FAFAFA]">Average Package</th>
                    {compared.map(({ college }) => (
                      <td key={college.id} className="p-4 border-l border-[#E5E7EB] tabular-nums">
                        {formatLpa(college.average_package)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th className="p-4 font-semibold text-black bg-[#FAFAFA]">Median Package</th>
                    {compared.map(({ college }) => (
                      <td key={college.id} className="p-4 border-l border-[#E5E7EB] tabular-nums">
                        {formatLpa(college.median_package)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th className="p-4 font-semibold text-black bg-[#FAFAFA] align-top">
                      Programs &amp; Total Fees
                    </th>
                    {compared.map(({ college, programs }) => (
                      <td key={college.id} className="p-4 border-l border-[#E5E7EB] align-top">
                        {programs.length === 0 ? (
                          <span className="text-[#4B5563]">
                            {college.fees_info || 'On request'}
                          </span>
                        ) : (
                          <ul className="space-y-1.5">
                            {programs.map((p) => (
                              <li key={`${p.college_id}-${p.program_id}`} className="flex justify-between gap-2 border-b border-[#F5F5F5] pb-1 last:border-b-0">
                                <span className="font-medium text-black">{p.programs?.name}</span>
                                <span className="text-[#4B5563] tabular-nums shrink-0">{formatFees(p.total_fees)}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th className="p-4 font-semibold text-black bg-[#FAFAFA]">Apply</th>
                    {compared.map(({ college }) => (
                      <td key={college.id} className="p-4 border-l border-[#E5E7EB]">
                        <button
                          type="button"
                          onClick={() => setApplyTarget({ id: college.id, name: college.name })}
                          className="button text-xs py-2 px-4 w-full min-h-[40px]"
                        >
                          Book Your Seat
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      <ApplyModal
        isOpen={Boolean(applyTarget)}
        onClose={() => setApplyTarget(null)}
        collegeId={applyTarget?.id || null}
        collegeName={applyTarget?.name || null}
        source="compare"
      />
    </div>
  );
};
