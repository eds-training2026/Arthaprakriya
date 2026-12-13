import React, { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Heart, Scale, Check, ChevronDown } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../context/AuthContext';
import { useCompare } from '../context/CompareContext';
import { ApplyModal } from '../components/common/ApplyModal';
import heroCampusBackdrop from '../assets/images/hero_campus_backdrop_1797106617843.jpg';

type TabKey = 'overview' | 'courses' | 'placements' | 'admission' | 'gallery' | 'faqs';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'overview', label: 'Overview' },
  { key: 'courses', label: 'Courses & Fees' },
  { key: 'placements', label: 'Placements' },
  { key: 'admission', label: 'Admission' },
  { key: 'gallery', label: 'Gallery' },
  { key: 'faqs', label: 'FAQs' },
];

export const CollegeDetail: React.FC = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { isSelected, toggleCompare } = useCompare();

  const [college, setCollege] = useState<any>(null);
  const [images, setImages] = useState<any[]>([]);
  const [collegePrograms, setCollegePrograms] = useState<any[]>([]);
  const [faqs, setFaqs] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [notFound, setNotFound] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [selectedProgramCategory, setSelectedProgramCategory] = useState<string>('All');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [savingMessage, setSavingMessage] = useState<string | null>(null);
  const [isApplyOpen, setIsApplyOpen] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    async function fetchCollegeDetail() {
      if (!id) return;
      try {
        setLoading(true);
        setNotFound(false);

        const [collegeRes, imagesRes, programsRes, faqsRes] = await Promise.all([
          supabase.from('colleges').select('*').eq('id', id).maybeSingle(),
          supabase.from('college_images').select('*').eq('college_id', id),
          supabase
            .from('college_programs')
            .select('college_id, program_id, duration, total_fees, yearly_fees, total_seats, average_package, accepted_exams, programs(*)')
            .eq('college_id', id),
          supabase.from('college_faqs').select('*').eq('college_id', id).order('sort_order', { ascending: true }),
        ]);

        if (!active) return;

        if (collegeRes.error || !collegeRes.data) {
          setNotFound(true);
          setCollege(null);
        } else {
          setCollege(collegeRes.data);
        }

        setImages(!imagesRes.error && imagesRes.data ? imagesRes.data : []);
        setCollegePrograms(!programsRes.error && programsRes.data ? programsRes.data : []);
        setFaqs(!faqsRes.error && faqsRes.data ? faqsRes.data : []);

        if (user && id) {
          const { data: savedData } = await supabase
            .from('saved_colleges')
            .select('college_id')
            .eq('user_id', user.id)
            .eq('college_id', id)
            .maybeSingle();
          if (active && savedData) setIsSaved(true);
        }
      } catch {
        if (active) setNotFound(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchCollegeDetail();
    return () => {
      active = false;
    };
  }, [id, user]);

  const programCategories = useMemo(() => {
    const cats = new Set<string>();
    collegePrograms.forEach((cp) => {
      const cat = cp.programs?.category;
      if (cat) cats.add(cat);
    });
    return ['All', ...Array.from(cats)];
  }, [collegePrograms]);

  const filteredPrograms = useMemo(() => {
    if (selectedProgramCategory === 'All') return collegePrograms;
    return collegePrograms.filter((cp) => cp.programs?.category === selectedProgramCategory);
  }, [collegePrograms, selectedProgramCategory]);

  const handleToggleSave = async () => {
    if (!user) {
      setSavingMessage('Please log in to save colleges to your profile.');
      return;
    }

    try {
      if (isSaved) {
        const { error } = await supabase
          .from('saved_colleges')
          .delete()
          .eq('user_id', user.id)
          .eq('college_id', id);
        if (error) throw error;
        setIsSaved(false);
        setSavingMessage('Removed from saved colleges');
      } else {
        const { error } = await supabase
          .from('saved_colleges')
          .insert({ user_id: user.id, college_id: id });
        if (error) throw error;
        setIsSaved(true);
        setSavingMessage('Saved to your saved colleges.');
      }
      setTimeout(() => setSavingMessage(null), 3000);
    } catch (err: any) {
      setSavingMessage('Error updating saved colleges: ' + err.message);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-24 text-center text-sm text-[#4B5563]">
        Loading college profile...
      </div>
    );
  }

  if (notFound || !college) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-8 py-24 text-center flex flex-col items-center gap-4">
        <h1 className="text-2xl font-bold text-black">College Not Found</h1>
        <p className="text-sm text-[#4B5563]">This college may have been unpublished or removed.</p>
        <Link to="/colleges" className="button text-xs min-h-[44px]">
          Back to Colleges Directory
        </Link>
      </div>
    );
  }

  const headerImage =
    college.image_url ||
    college.image ||
    images[0]?.image_url ||
    images[0]?.url ||
    heroCampusBackdrop;

  const locationText =
    [college.city, college.state].filter(Boolean).join(', ') || college.location || 'India';

  const formatMoney = (val: any) => {
    if (val === null || val === undefined || val === '') return 'On request';
    const num = Number(val);
    if (Number.isNaN(num)) return String(val);
    return `₹${num.toLocaleString('en-IN')}`;
  };

  const formatLpa = (val: any) => {
    if (val === null || val === undefined || val === '') return '—';
    return `₹${val} LPA`;
  };

  const selectedCompare = isSelected(college.id);

  return (
    <div className="bg-white text-black">
      {/* Header Banner */}
      <section className="relative overflow-hidden bg-[#111111]">
        <img
          src={headerImage}
          alt={college.name}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/75 to-black/60"
        />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-8 pt-8 pb-12 sm:pb-16 flex flex-col gap-6">
          <div>
            <Link
              to="/colleges"
              className="inline-flex items-center gap-2 text-xs font-medium text-neutral-200 hover:text-[#DC2626] transition-colors min-h-[40px]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Colleges</span>
            </Link>
          </div>

          <div className="grid grid-cols-12 gap-6 items-end">
            <div className="col-span-12 lg:col-span-8 flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-200">
                <span className="w-5 h-[2px] bg-[#DC2626] shrink-0" aria-hidden="true" />
                <span className="text-white font-semibold uppercase tracking-wider">
                  {college.category || 'University'}
                </span>
                <span aria-hidden="true">·</span>
                <span>{locationText}</span>
                {college.established_year && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">Est. {college.established_year}</span>
                  </>
                )}
                {college.highest_package && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-white font-semibold tabular-nums">
                      Highest Pkg: {formatLpa(college.highest_package)}
                    </span>
                  </>
                )}
                {college.official_website && (
                  <>
                    <span aria-hidden="true">·</span>
                    <a
                      href={college.official_website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-white underline underline-offset-4 hover:text-[#DC2626] transition-colors"
                    >
                      Official Website
                    </a>
                  </>
                )}
              </div>
              <h1 className="text-white">{college.name}</h1>
            </div>

            <div className="col-span-12 lg:col-span-4 flex flex-wrap lg:justify-end gap-2.5">
              <button
                type="button"
                onClick={handleToggleSave}
                aria-label={isSaved ? 'Remove college from saved' : 'Save college'}
                className={`min-h-[44px] px-4 py-2 text-xs font-medium inline-flex items-center justify-center gap-1.5 border transition-colors ${
                  isSaved
                    ? 'bg-[#DC2626] border-[#DC2626] text-white'
                    : 'bg-black/40 border-white text-white hover:bg-[#DC2626] hover:border-[#DC2626]'
                }`}
              >
                <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
                <span>{isSaved ? 'Saved' : 'Save'}</span>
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
                className={`min-h-[44px] px-4 py-2 text-xs font-medium inline-flex items-center justify-center gap-1.5 border transition-colors ${
                  selectedCompare
                    ? 'bg-white border-white text-black'
                    : 'bg-black/40 border-white text-white hover:bg-white hover:text-black'
                }`}
              >
                {selectedCompare ? (
                  <Check className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Scale className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{selectedCompare ? 'Comparing' : 'Compare'}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsApplyOpen(true)}
                className="min-h-[44px] px-5 py-2 text-xs font-semibold inline-flex items-center justify-center bg-[#DC2626] border border-[#DC2626] text-white hover:bg-white hover:text-black hover:border-white transition-colors"
              >
                Apply Now
              </button>
            </div>
          </div>
        </div>
      </section>

      {savingMessage && (
        <div className="max-w-6xl mx-auto px-4 sm:px-8 pt-6">
          <div className="p-3.5 bg-[#F5F5F5] border border-black text-xs text-black font-medium">
            {savingMessage}
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="border-b border-[#E5E7EB] bg-[#F5F5F5]">
        <div
          role="tablist"
          aria-label="College sections"
          className="max-w-6xl mx-auto px-4 sm:px-8 flex items-center overflow-x-auto gap-1"
        >
          {TABS.map((t) => {
            const isActive = activeTab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(t.key)}
                className={`min-h-[48px] px-4 py-3 text-xs sm:text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${
                  isActive
                    ? 'border-[#DC2626] text-black bg-white'
                    : 'border-transparent text-[#4B5563] hover:text-black'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <section className="max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-12">
        {activeTab === 'overview' && (
          <div className="grid grid-cols-12 gap-8">
            <div className="col-span-12 lg:col-span-8 flex flex-col gap-6">
              <div>
                <h2 className="text-xl font-bold text-black mb-3">About the Institution</h2>
                <p className="text-sm text-[#4B5563] leading-relaxed whitespace-pre-line">
                  {college.description || 'Details for this institution will be updated shortly.'}
                </p>
              </div>

              {college.key_programs && (
                <div className="pt-6 border-t border-[#E5E7EB]">
                  <h3 className="text-base font-bold text-black mb-3">Key Programs</h3>
                  <div className="flex flex-wrap gap-2">
                    {college.key_programs.split(/[,;|]/).map((tag: string) => {
                      const trimmed = tag.trim();
                      if (!trimmed) return null;
                      return (
                        <span
                          key={trimmed}
                          className="px-3 py-1.5 bg-[#F5F5F5] border border-[#E5E7EB] text-xs font-medium text-black"
                        >
                          {trimmed}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <aside className="col-span-12 lg:col-span-4 bg-[#F5F5F5] border border-[#E5E7EB] p-6 flex flex-col gap-4 h-fit text-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-black border-b border-[#E5E7EB] pb-3">
                Institution Facts
              </h3>
              <dl className="space-y-3">
                <div className="flex justify-between gap-2">
                  <dt className="text-[#4B5563]">College Type</dt>
                  <dd className="font-semibold text-black">{college.college_type || '—'}</dd>
                </div>
                <div className="flex justify-between gap-2 pt-2 border-t border-[#E5E7EB]">
                  <dt className="text-[#4B5563]">Rank Position</dt>
                  <dd className="font-semibold text-black tabular-nums">
                    {college.rank_position ? `#${college.rank_position}` : '—'}
                  </dd>
                </div>
                <div className="flex justify-between gap-2 pt-2 border-t border-[#E5E7EB]">
                  <dt className="text-[#4B5563]">NAAC Grade</dt>
                  <dd className="font-semibold text-black">{college.naac_grade || '—'}</dd>
                </div>
                <div className="flex justify-between gap-2 pt-2 border-t border-[#E5E7EB]">
                  <dt className="text-[#4B5563]">Approvals</dt>
                  <dd className="font-semibold text-black text-right">{college.approvals || '—'}</dd>
                </div>
                <div className="flex justify-between gap-2 pt-2 border-t border-[#E5E7EB]">
                  <dt className="text-[#4B5563]">Alumni Network</dt>
                  <dd className="font-semibold text-black tabular-nums">
                    {college.alumni_count != null ? Number(college.alumni_count).toLocaleString('en-IN') : '—'}
                  </dd>
                </div>
              </dl>
            </aside>
          </div>
        )}

        {activeTab === 'courses' && (
          <div>
            {collegePrograms.length === 0 ? (
              <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-8 text-center flex flex-col items-center gap-3">
                <h2 className="text-base font-bold text-black">Courses &amp; Fees Not Listed Yet</h2>
                <p className="text-sm text-[#4B5563] max-w-md">
                  {college.fees_info
                    ? `General Fee Summary: ${college.fees_info}`
                    : 'Request the updated course-wise fee structure directly from our admissions desk.'}
                </p>
                <button
                  type="button"
                  onClick={() => setIsApplyOpen(true)}
                  className="button text-xs min-h-[44px]"
                >
                  Request Fee Structure
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-12 gap-6">
                <aside className="col-span-12 md:col-span-3">
                  <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-4 flex flex-col gap-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#4B5563] px-2 pb-2">
                      Filter by Stream
                    </span>
                    {programCategories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedProgramCategory(cat)}
                        className={`text-left px-3 py-2 text-xs font-medium min-h-[40px] border transition-colors ${
                          selectedProgramCategory === cat
                            ? 'bg-black text-white border-black'
                            : 'bg-white text-black border-[#E5E7EB] hover:border-black'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </aside>

                <div className="col-span-12 md:col-span-9 space-y-4">
                  {filteredPrograms.map((cp) => (
                    <div
                      key={`${cp.college_id}-${cp.program_id}`}
                      className="bg-white border border-[#E5E7EB] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex flex-col gap-1.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="text-[#DC2626] font-semibold uppercase tracking-wider">
                            {cp.programs?.category || 'Program'}
                          </span>
                          {cp.programs?.level && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#4B5563]">{cp.programs.level}</span>
                            </>
                          )}
                          {cp.duration && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#4B5563]">{cp.duration}</span>
                            </>
                          )}
                        </div>
                        <h3 className="text-lg font-bold text-black">
                          {cp.programs?.name || 'Degree Program'}
                        </h3>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#4B5563] tabular-nums">
                          <span>
                            Total Fees: <strong className="text-black">{formatMoney(cp.total_fees)}</strong>
                          </span>
                          <span>
                            Yearly Fees: <strong className="text-black">{formatMoney(cp.yearly_fees)}</strong>
                          </span>
                          {cp.total_seats != null && (
                            <span>
                              Seats: <strong className="text-black">{cp.total_seats}</strong>
                            </span>
                          )}
                          {cp.accepted_exams && (
                            <span>
                              Exams: <strong className="text-black">{cp.accepted_exams}</strong>
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsApplyOpen(true)}
                        className="button text-xs py-2.5 px-4 min-h-[44px] shrink-0"
                      >
                        Apply Now
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'placements' && (
          <div>
            {college.highest_package == null &&
            college.average_package == null &&
            college.median_package == null ? (
              <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-8 text-center">
                <h2 className="text-base font-bold text-black mb-1">Placement Statistics Unavailable</h2>
                <p className="text-sm text-[#4B5563]">
                  Placement records for this institution have not been published yet.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-6">
                <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
                  <h2 className="text-xl font-bold text-black">Placement Record</h2>
                  {college.placement_year && (
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#DC2626] tabular-nums">
                      Cycle: {college.placement_year}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-6">
                    <span className="text-xs uppercase tracking-wider text-[#4B5563] block mb-2">
                      Highest Package
                    </span>
                    <span className="text-3xl font-bold text-black tabular-nums">
                      {formatLpa(college.highest_package)}
                    </span>
                  </div>
                  <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-6">
                    <span className="text-xs uppercase tracking-wider text-[#4B5563] block mb-2">
                      Average Package
                    </span>
                    <span className="text-3xl font-bold text-black tabular-nums">
                      {formatLpa(college.average_package)}
                    </span>
                  </div>
                  <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-6">
                    <span className="text-xs uppercase tracking-wider text-[#4B5563] block mb-2">
                      Median Package
                    </span>
                    <span className="text-3xl font-bold text-black tabular-nums">
                      {formatLpa(college.median_package)}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'admission' && (
          <div>
            {!college.admission_process && !college.eligibility ? (
              <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-8 text-center">
                <h2 className="text-base font-bold text-black mb-1">Admission Details Pending</h2>
                <p className="text-sm text-[#4B5563]">
                  Contact our counsellors for the latest application schedule and eligibility criteria.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white border border-[#E5E7EB] p-6 flex flex-col gap-2">
                  <h2 className="text-base font-bold text-black">Eligibility Criteria</h2>
                  <p className="text-sm text-[#4B5563] leading-relaxed whitespace-pre-line">
                    {college.eligibility || 'Eligibility criteria will be confirmed during counselling.'}
                  </p>
                </div>
                <div className="bg-white border border-[#E5E7EB] p-6 flex flex-col gap-2">
                  <h2 className="text-base font-bold text-black">Admission Process</h2>
                  <p className="text-sm text-[#4B5563] leading-relaxed whitespace-pre-line">
                    {college.admission_process || 'Process details will be shared on application.'}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'gallery' && (
          <div>
            {images.length === 0 ? (
              <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-8 text-center">
                <h2 className="text-base font-bold text-black mb-1">No Gallery Photos Yet</h2>
                <p className="text-sm text-[#4B5563]">Campus photos for this institution will appear here.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {images.map((img, idx) => (
                  <div key={img.id || idx} className="border border-[#E5E7EB] bg-[#F5F5F5]">
                    <img
                      src={img.image_url || img.url}
                      alt={img.caption || `${college.name} campus view`}
                      referrerPolicy="no-referrer"
                      className="w-full h-52 object-cover"
                    />
                    {img.caption && (
                      <div className="p-3 text-xs text-[#4B5563] border-t border-[#E5E7EB] bg-white">
                        {img.caption}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'faqs' && (
          <div>
            {faqs.length === 0 ? (
              <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-8 text-center">
                <h2 className="text-base font-bold text-black mb-1">No FAQs Published Yet</h2>
                <p className="text-sm text-[#4B5563]">
                  Have a specific question about {college.name}? Click Apply Now to ask our team.
                </p>
              </div>
            ) : (
              <div className="border-t border-[#E5E7EB] max-w-3xl">
                {faqs.map((faq, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div key={faq.id || idx} className="border-b border-[#E5E7EB]">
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
                        <p className="pb-5 text-sm text-[#4B5563] leading-relaxed pr-8 whitespace-pre-line">
                          {faq.answer}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>

      <ApplyModal
        isOpen={isApplyOpen}
        onClose={() => setIsApplyOpen(false)}
        collegeId={college.id}
        collegeName={college.name}
        source="college_detail"
      />
    </div>
  );
};
