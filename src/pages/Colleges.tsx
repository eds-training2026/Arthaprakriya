import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Search, AlertCircle, Scale, Check, ChevronLeft, ChevronRight, X, PhoneCall } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { useCompare } from '../context/CompareContext';
import { ApplyModal } from '../components/common/ApplyModal';

const STREAM_OPTIONS = [
  'All',
  'Engineering',
  'Management',
  'Medical',
  'Pharmacy',
  'Technology',
  'Business',
  'Arts & Science',
  'Law',
];

type SortKey = 'rank' | 'name' | 'highest_package';

export const Colleges: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isSelected, toggleCompare } = useCompare();

  const initialSortParam = searchParams.get('sort');
  const initialSort: SortKey =
    initialSortParam === 'name' || initialSortParam === 'highest_package' ? initialSortParam : 'rank';

  const [searchTerm, setSearchTerm] = useState<string>(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState<string>(searchParams.get('category') || 'All');
  const [selectedState, setSelectedState] = useState<string>(searchParams.get('state') || 'All');
  const [selectedProgramId, setSelectedProgramId] = useState<string>(searchParams.get('program') || '');
  const [selectedProgramName, setSelectedProgramName] = useState<string>('');
  const [viewMode, setViewMode] = useState<string>(searchParams.get('view') || '');
  const [sortBy, setSortBy] = useState<SortKey>(initialSort);
  const [pageSize, setPageSize] = useState<number>(10);
  const [page, setPage] = useState<number>(0);

  const [colleges, setColleges] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [availableStates, setAvailableStates] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [applyCollege, setApplyCollege] = useState<{ id: string; name: string } | null>(null);

  // Sync URL params if user navigates from Navbar or Home links
  useEffect(() => {
    const qParam = searchParams.get('q') || '';
    const catParam = searchParams.get('category') || 'All';
    const stateParam = searchParams.get('state') || 'All';
    const programParam = searchParams.get('program') || '';
    const viewParam = searchParams.get('view') || '';
    const sortParam = searchParams.get('sort');

    setSearchTerm(qParam);
    setSelectedCategory(catParam);
    setSelectedState(stateParam);
    setSelectedProgramId(programParam);
    setViewMode(viewParam);
    if (sortParam === 'rank' || sortParam === 'name' || sortParam === 'highest_package') {
      setSortBy(sortParam);
    }
    setPage(0);
  }, [searchParams]);

  // Load distinct published states for state filter & state-wise view
  useEffect(() => {
    async function loadStates() {
      try {
        const { data } = await supabase
          .from('colleges')
          .select('state')
          .eq('is_published', true);
        if (data) {
          const uniq = Array.from(
            new Set(
              data
                .map((r: any) => (r.state || '').trim())
                .filter(Boolean)
            )
          ).sort();
          setAvailableStates(uniq);
        }
      } catch {
        // ignore
      }
    }
    loadStates();
  }, []);

  useEffect(() => {
    let active = true;
    async function fetchColleges() {
      try {
        setLoading(true);
        setError(null);

        // If filtering by ?program=<id>, fetch matching college_ids first
        let programCollegeIds: string[] | null = null;
        if (selectedProgramId) {
          const [progInfoRes, cpRes] = await Promise.all([
            supabase.from('programs').select('name').eq('id', selectedProgramId).maybeSingle(),
            supabase.from('college_programs').select('college_id').eq('program_id', selectedProgramId),
          ]);
          if (!active) return;
          setSelectedProgramName(progInfoRes.data?.name || '');
          programCollegeIds = (cpRes.data || []).map((r: any) => String(r.college_id));
          if (programCollegeIds.length === 0) {
            setColleges([]);
            setTotalCount(0);
            setLoading(false);
            return;
          }
        } else {
          setSelectedProgramName('');
        }

        const from = page * pageSize;
        const to = from + pageSize - 1;

        const buildQuery = (withScript6Sort: boolean) => {
          let query = supabase
            .from('colleges')
            .select('*', { count: 'exact' })
            .eq('is_published', true);

          if (programCollegeIds) {
            query = query.in('id', programCollegeIds);
          }

          if (selectedCategory && selectedCategory !== 'All') {
            query = query.ilike('category', `%${selectedCategory}%`);
          }

          if (selectedState && selectedState !== 'All') {
            query = query.ilike('state', `%${selectedState}%`);
          }

          const q = searchTerm.trim();
          if (q) {
            const safe = q.replace(/,/g, ' ');
            query = query.or(`name.ilike.%${safe}%,city.ilike.%${safe}%`);
          }

          if (withScript6Sort) {
            if (sortBy === 'rank') {
              query = query.order('rank_position', { ascending: true, nullsFirst: false }).order('name', { ascending: true });
            } else if (sortBy === 'highest_package') {
              query = query.order('highest_package', { ascending: false, nullsFirst: false }).order('name', { ascending: true });
            } else {
              query = query.order('name', { ascending: true });
            }
          } else {
            query = query.order('name', { ascending: true });
          }

          return query.range(from, to);
        };

        let res = await buildQuery(true);
        if (res.error && (res.error.message.includes('column') || res.error.message.includes('rank_position') || res.error.message.includes('highest_package'))) {
          res = await buildQuery(false);
        }

        if (res.error) throw res.error;
        if (!active) return;

        setColleges(res.data || []);
        setTotalCount(res.count ?? (res.data ? res.data.length : 0));
      } catch (err: any) {
        if (!active) return;
        setError(err?.message || 'Unable to load published colleges right now.');
        setColleges([]);
        setTotalCount(0);
      } finally {
        if (active) setLoading(false);
      }
    }

    const timer = setTimeout(fetchColleges, 180);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchTerm, selectedCategory, selectedState, selectedProgramId, sortBy, page, pageSize]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('All');
    setSelectedState('All');
    setSelectedProgramId('');
    setSelectedProgramName('');
    setViewMode('');
    setSortBy('rank');
    setPage(0);
    setSearchParams({});
  };

  const clearProgramFilter = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('program');
    setSearchParams(next);
  };

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  const formatLpa = (val: any) => {
    if (val === null || val === undefined || val === '') return '—';
    return `₹${val} LPA`;
  };

  const parseTags = (raw?: string | null): string[] => {
    if (!raw) return [];
    return raw
      .split(/[,;|]/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 4);
  };

  return (
    <div className="bg-white text-black">
      <section className="max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-14 flex flex-col gap-6">
        <div className="flex flex-col gap-2 max-w-2xl">
          <span className="eyebrow text-xs uppercase tracking-wider">Directory</span>
          <h1>Partner Colleges &amp; Universities</h1>
          <p className="lead">
            Search published institutions by name or city, filter by stream and state, and compare placements side-by-side.
          </p>
        </div>

        {/* Active ?program= or ?view=state helper bar */}
        {(selectedProgramId || viewMode === 'state') && (
          <div className="flex flex-col gap-3">
            {selectedProgramId && (
              <div className="bg-white border border-black px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
                <span>
                  Filtered by program:{' '}
                  <strong className="text-[#DC2626]">
                    {selectedProgramName || 'Selected Degree Program'}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={clearProgramFilter}
                  className="inline-flex items-center gap-1 font-semibold text-black hover:text-[#DC2626]"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Clear Program</span>
                </button>
              </div>
            )}

            {viewMode === 'state' && availableStates.length > 0 && (
              <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-4 flex flex-col gap-2.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-black">
                  Select a State
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedState('All');
                      setPage(0);
                    }}
                    className={`px-3 py-1.5 text-xs font-medium border min-h-[36px] ${
                      selectedState === 'All'
                        ? 'bg-black text-white border-black'
                        : 'bg-white text-black border-[#E5E7EB] hover:border-black'
                    }`}
                  >
                    All States
                  </button>
                  {availableStates.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        setSelectedState(st);
                        setPage(0);
                      }}
                      className={`px-3 py-1.5 text-xs font-medium border min-h-[36px] ${
                        selectedState === st
                          ? 'bg-[#DC2626] text-white border-[#DC2626]'
                          : 'bg-white text-black border-[#E5E7EB] hover:border-black'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Search, Stream, State, Sort & Page Size Toolbar */}
        <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-4 sm:p-5 flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="relative md:col-span-5">
              <Search className="w-4 h-4 text-[#4B5563] absolute left-3.5 top-3.5" aria-hidden="true" />
              <input
                type="text"
                aria-label="Search colleges by name or city"
                placeholder="Search college name or city..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(0);
                }}
                className="w-full bg-white border border-[#E5E7EB] pl-10 pr-4 py-2.5 text-sm text-black placeholder-[#4B5563] focus:outline-none focus:border-black min-h-[44px]"
              />
            </div>

            <div className="md:col-span-3">
              <select
                aria-label="Filter by state"
                value={selectedState}
                onChange={(e) => {
                  setSelectedState(e.target.value);
                  setPage(0);
                }}
                className="w-full min-h-[44px] bg-white border border-[#E5E7EB] px-3 py-2 text-xs font-medium text-black focus:outline-none focus:border-black"
              >
                <option value="All">All States</option>
                {availableStates.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
                {selectedState !== 'All' && !availableStates.includes(selectedState) && (
                  <option value={selectedState}>{selectedState}</option>
                )}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                aria-label="Sort colleges"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value as SortKey);
                  setPage(0);
                }}
                className="w-full min-h-[44px] bg-white border border-[#E5E7EB] px-3 py-2 text-xs font-medium text-black focus:outline-none focus:border-black"
              >
                <option value="rank">Sort: Rank</option>
                <option value="name">Sort: Name (A-Z)</option>
                <option value="highest_package">Sort: Highest Pkg</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                aria-label="Colleges per page"
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(0);
                }}
                className="w-full min-h-[44px] bg-white border border-[#E5E7EB] px-3 py-2 text-xs font-medium text-black focus:outline-none focus:border-black tabular-nums"
              >
                <option value={10}>10 / page</option>
                <option value={20}>20 / page</option>
                <option value={50}>50 / page</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 flex-wrap pt-1">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {STREAM_OPTIONS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    setPage(0);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap border transition-colors min-h-[38px] ${
                    selectedCategory === cat
                      ? 'bg-black text-white border-black'
                      : 'bg-white text-black border-[#E5E7EB] hover:border-black'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="text-xs font-semibold text-black tabular-nums">
              {loading ? 'Searching...' : `${totalCount} ${totalCount === 1 ? 'college' : 'colleges'} found`}
            </div>
          </div>
        </div>
      </section>

      <section className="swiss-grid">
        {loading && (
          <div className="col-span-12 py-16 text-center text-sm text-[#4B5563]">
            Loading published colleges...
          </div>
        )}

        {error && !loading && (
          <div className="col-span-12 p-6 bg-[#FEF2F2] border border-[#DC2626] text-[#DC2626] text-sm flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
            <div>
              <div className="font-bold">Failed to load colleges</div>
              <div>{error}</div>
            </div>
          </div>
        )}

        {!loading && !error && colleges.length === 0 && (
          <div className="col-span-12 py-16 text-center flex flex-col items-center gap-4 bg-[#F5F5F5] border border-[#E5E7EB] p-8">
            <div className="flex flex-col gap-1.5 max-w-md">
              <h3 className="font-bold text-black text-base">
                {selectedProgramId ? 'No colleges listed for this program yet' : 'No Colleges Found'}
              </h3>
              <p className="text-sm text-[#4B5563]">
                {selectedProgramId
                  ? 'Our counsellors can share verified institutions, eligibility, and upcoming intake options for this degree.'
                  : 'Try adjusting your search query, program, stream, or state filter.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {selectedProgramId && (
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('open-callback-modal'))}
                  className="min-h-[44px] px-5 py-2.5 bg-[#DC2626] border border-[#DC2626] text-white text-xs font-semibold hover:bg-black hover:border-black transition-colors inline-flex items-center gap-2"
                >
                  <PhoneCall className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Get Free Counselling</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleResetFilters}
                className="button button--outline text-xs min-h-[44px]"
              >
                Reset Filters
              </button>
            </div>
          </div>
        )}

        {!loading && colleges.length > 0 && (
          <div className="col-span-12 flex flex-col gap-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {colleges.map((college) => {
                const tags = parseTags(college.key_programs);
                const selected = isSelected(college.id);

                return (
                  <article
                    key={college.id}
                    className="bg-white border border-[#E5E7EB] flex flex-col justify-between"
                  >
                    <div>
                      <div className="h-44 bg-[#F5F5F5] border-b border-[#E5E7EB] overflow-hidden relative">
                        {college.image_url || college.image ? (
                          <img
                            src={college.image_url || college.image}
                            alt={college.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center p-4 text-xs font-medium text-[#4B5563]">
                            {college.category || 'Partner Institution'}
                          </div>
                        )}
                        {college.rank_position && (
                          <span className="absolute top-2.5 left-2.5 bg-black text-white px-2.5 py-1 text-[11px] font-bold tabular-nums">
                            Rank #{college.rank_position}
                          </span>
                        )}
                      </div>

                      <div className="p-5 flex flex-col gap-3">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#4B5563]">
                          <span className="text-[#DC2626] font-semibold">
                            {college.category || 'University'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {[college.city, college.state].filter(Boolean).join(', ') ||
                              college.location ||
                              'India'}
                          </span>
                        </div>

                        <Link
                          to={`/colleges/${college.id}`}
                          className="text-lg font-bold text-black hover:text-[#DC2626] transition-colors leading-snug"
                        >
                          {college.name}
                        </Link>

                        <div className="flex flex-wrap gap-2 text-[11px] text-[#4B5563] tabular-nums">
                          {college.established_year && (
                            <span className="px-2 py-0.5 bg-[#F5F5F5] border border-[#E5E7EB] text-black font-medium">
                              Since {college.established_year}
                            </span>
                          )}
                          {college.naac_grade && (
                            <span className="px-2 py-0.5 bg-[#F5F5F5] border border-[#E5E7EB] text-black font-medium">
                              NAAC {college.naac_grade}
                            </span>
                          )}
                          {college.college_type && (
                            <span className="px-2 py-0.5 bg-[#F5F5F5] border border-[#E5E7EB] text-black font-medium">
                              {college.college_type}
                            </span>
                          )}
                        </div>

                        {tags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {tags.map((tag) => (
                              <span
                                key={tag}
                                className="px-2 py-0.5 border border-[#E5E7EB] text-[11px] text-black bg-white"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E5E7EB] text-xs tabular-nums">
                          <div>
                            <span className="text-[#4B5563] block text-[11px]">Highest Package</span>
                            <strong className="text-black">{formatLpa(college.highest_package)}</strong>
                          </div>
                          <div>
                            <span className="text-[#4B5563] block text-[11px]">Average Package</span>
                            <strong className="text-black">{formatLpa(college.average_package)}</strong>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-5 pt-0 flex flex-col gap-2">
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setApplyCollege({ id: college.id, name: college.name })}
                          className="button text-xs py-2.5 px-3 min-h-[44px]"
                        >
                          Book Your Seat
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            toggleCompare({
                              id: college.id,
                              name: college.name,
                              city: college.city,
                              state: college.state,
                              category: college.category,
                            })
                          }
                          className={`min-h-[44px] px-3 py-2 text-xs font-medium border inline-flex items-center justify-center gap-1.5 transition-colors ${
                            selected
                              ? 'bg-[#DC2626] border-[#DC2626] text-white'
                              : 'bg-white border-black text-black hover:bg-[#F5F5F5]'
                          }`}
                        >
                          {selected ? (
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <Scale className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          <span>{selected ? 'Comparing' : 'Compare'}</span>
                        </button>
                      </div>
                      <Link
                        to={`/colleges/${college.id}`}
                        className="text-xs font-semibold text-black hover:text-[#DC2626] inline-flex items-center justify-center gap-1 py-2 border border-[#E5E7EB] bg-[#F5F5F5] min-h-[40px]"
                      >
                        <span>View Full Profile &amp; Fees</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>

            {totalPages > 1 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-[#E5E7EB]">
                <span className="text-xs text-[#4B5563] tabular-nums">
                  Page {page + 1} of {totalPages}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page === 0}
                    onClick={() => {
                      setPage((p) => Math.max(0, p - 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="button button--outline text-xs py-2 px-4 min-h-[44px] disabled:opacity-40"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    disabled={page + 1 >= totalPages}
                    onClick={() => {
                      setPage((p) => p + 1);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="button button--outline text-xs py-2 px-4 min-h-[44px] disabled:opacity-40"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      <ApplyModal
        isOpen={Boolean(applyCollege)}
        onClose={() => setApplyCollege(null)}
        collegeId={applyCollege?.id || null}
        collegeName={applyCollege?.name || null}
        source="college_card"
      />
    </div>
  );
};
