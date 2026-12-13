import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Search, AlertCircle, Lock } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../context/AuthContext';
import { LoginModal } from '../components/common/LoginModal';

const FALLBACK_COLLEGES = [
  { id: '1', name: 'Stanford Institute of Technology', location: 'California, USA', category: 'Engineering' },
  { id: '2', name: 'Cambridge Global University', location: 'Cambridge, UK', category: 'Medical' },
  { id: '3', name: 'Zurich Polytechnic Academy', location: 'Zurich, Switzerland', category: 'Technology' },
  { id: '4', name: 'Tokyo Institute of Advanced Sciences', location: 'Tokyo, Japan', category: 'Engineering' },
  { id: '5', name: 'Global Business School Singapore', location: 'Singapore', category: 'Business' },
];

const CATEGORIES = ['All', 'Engineering', 'Management', 'Medical', 'Technology', 'Business'];

export const Colleges: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category');
  const validInitialCategory = initialCategory && CATEGORIES.includes(initialCategory) ? initialCategory : 'All';

  const [colleges, setColleges] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>(validInitialCategory);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);

  const categories = CATEGORIES;

  useEffect(() => {
    async function fetchColleges() {
      try {
        setLoading(true);
        setError(null);

        const { data, error: fetchError } = await supabase.from('colleges').select('*');
        if (fetchError) throw fetchError;

        const rawData = data || [];
        const publishedData = rawData.filter(c => c.is_published !== false);

        let finalData = publishedData.length > 0 ? publishedData : FALLBACK_COLLEGES;

        if (selectedCategory !== 'All') {
          finalData = finalData.filter(c => (c.category || 'Engineering') === selectedCategory);
        }

        if (searchTerm.trim()) {
          finalData = finalData.filter(c => (c.name || '').toLowerCase().includes(searchTerm.toLowerCase()));
        }

        setColleges(finalData);
      } catch (err: any) {
        console.warn('Using fallback colleges due to database schema:', err.message);
        let filtered = FALLBACK_COLLEGES;
        if (selectedCategory !== 'All') {
          filtered = filtered.filter(c => c.category === selectedCategory);
        }
        if (searchTerm.trim()) {
          filtered = filtered.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()));
        }
        setColleges(filtered);
      } finally {
        setLoading(false);
      }
    }

    const timer = setTimeout(fetchColleges, 200);
    return () => clearTimeout(timer);
  }, [searchTerm, selectedCategory]);

  const guestLimit = colleges.length > 3 ? 3 : Math.max(1, colleges.length - 1);
  const isGuestRestricted = !authLoading && !user && colleges.length > 1;
  const visibleColleges = isGuestRestricted ? colleges.slice(0, guestLimit) : colleges;
  const hiddenCount = Math.max(colleges.length - visibleColleges.length, 0);

  return (
    <div className="bg-white text-black">
      <section className="max-w-6xl mx-auto px-4 sm:px-8 py-12 sm:py-16 flex flex-col gap-6">
        <div className="flex flex-col gap-3 max-w-2xl">
          <span className="eyebrow text-xs uppercase tracking-wider">Directory</span>
          <h1>Partner Colleges & Universities</h1>
          <p className="lead">
            Browse published partner institutions worldwide and filter by category or name.
          </p>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-4 sm:p-5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#4B5563] absolute left-3.5 top-3.5" aria-hidden="true" />
            <input
              type="text"
              aria-label="Search colleges by name"
              placeholder="Search colleges by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-[#E5E7EB] pl-10 pr-4 py-2.5 text-sm text-black placeholder-[#4B5563] focus:outline-none focus:border-black min-h-[44px]"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap border transition-colors min-h-[40px] ${
                  selectedCategory === cat
                    ? 'bg-black text-white border-black'
                    : 'bg-white text-black border-[#E5E7EB] hover:border-black'
                }`}
              >
                {cat}
              </button>
            ))}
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
          <div className="col-span-12 p-6 bg-[#F5F5F5] border border-[#DC2626] text-[#DC2626] text-sm flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
            <div>
              <div className="font-bold">Failed to load colleges</div>
              <div>{error}</div>
            </div>
          </div>
        )}

        {!loading && !error && colleges.length === 0 && (
          <div className="col-span-12 py-16 text-center flex flex-col items-center gap-4 bg-[#F5F5F5] border border-[#E5E7EB] p-8">
            <div className="flex flex-col gap-1">
              <h3 className="font-bold text-black text-base">No Colleges Found</h3>
              <p className="text-sm text-[#4B5563]">Try adjusting your search query or category filter.</p>
            </div>
            <button
              type="button"
              onClick={() => { setSearchTerm(''); setSelectedCategory('All'); }}
              className="button button--outline text-xs min-h-[44px]"
            >
              Reset Filters
            </button>
          </div>
        )}

        {!loading && visibleColleges.length > 0 && (
          <div className="col-span-12 flex flex-col gap-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleColleges.map((college) => (
                <div key={college.id || college.name} className="bg-white border border-[#E5E7EB] flex flex-col justify-between">
                  <div className="h-44 bg-[#F5F5F5] border-b border-[#E5E7EB] overflow-hidden">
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
                  </div>
                  <div className="p-6 flex flex-col gap-4 flex-1 justify-between">
                    <div className="flex flex-col gap-1.5">
                      <div className="text-xs text-[#4B5563]">
                        <span className="text-[#DC2626] font-medium">{college.category || 'University'}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{[college.city, college.state].filter(Boolean).join(', ') || college.location || 'Global'}</span>
                      </div>
                      <h3 className="text-lg font-bold text-black">{college.name}</h3>
                    </div>
                    <Link
                      to={`/colleges/${college.id || 1}`}
                      className="button button--outline text-xs py-2.5 px-4 w-full min-h-[44px]"
                    >
                      <span>View College Details</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {isGuestRestricted && hiddenCount > 0 && (
              <div className="bg-[#F5F5F5] border border-[#000000] p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                <div className="flex items-start gap-3">
                  <Lock className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="flex flex-col gap-1">
                    <span className="eyebrow text-xs uppercase tracking-wider tabular-nums">
                      Showing {visibleColleges.length} of {colleges.length} Colleges
                    </span>
                    <h2 className="text-lg font-bold text-black">
                      Sign in to view all {colleges.length} partner institutions
                    </h2>
                    <p className="text-xs text-[#4B5563]">
                      {hiddenCount} more {hiddenCount === 1 ? 'college is' : 'colleges are'} available in the full directory after login.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsLoginModalOpen(true)}
                  className="button text-xs py-3 px-6 min-h-[44px] shrink-0"
                >
                  <span>View All Colleges</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        title={`Sign in to View All ${colleges.length} Colleges`}
        subtitle="Sign in with your student account to unlock the complete list of partner colleges and universities."
      />
    </div>
  );
};
