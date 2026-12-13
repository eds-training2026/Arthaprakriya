import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, AlertCircle, Lock, Search } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../context/AuthContext';
import { LoginModal } from '../components/common/LoginModal';

const FALLBACK_COURSES = [
  { id: '101', title: 'Full-Stack Cloud Architecture with Supabase & React', duration: '12 Weeks', level: 'Advanced', fee: 499 },
  { id: '102', title: 'Advanced PostgreSQL Database Design & Optimization', duration: '8 Weeks', level: 'Intermediate', fee: 349 },
  { id: '103', title: 'Artificial Intelligence & Generative Models Engineering', duration: '10 Weeks', level: 'Advanced', fee: 599 },
  { id: '104', title: 'Cybersecurity & Role-Based Access Control Systems', duration: '6 Weeks', level: 'Intermediate', fee: 299 },
];

const LEVELS = ['All', 'Beginner', 'Intermediate', 'Advanced'];

export const Courses: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  const [allCourses, setAllCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedLevel, setSelectedLevel] = useState<string>('All');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);

  useEffect(() => {
    async function fetchCourses() {
      try {
        setLoading(true);
        setError(null);

        const { data, error: fetchError } = await supabase
          .from('courses')
          .select('id, title, category, duration, level, mode, fee, image_url, is_published')
          .eq('is_published', true);

        if (fetchError) throw fetchError;

        if (!data || data.length === 0) {
          setAllCourses(FALLBACK_COURSES);
        } else {
          setAllCourses(data);
        }
      } catch (err: any) {
        console.error('Error fetching courses:', err);
        setAllCourses(FALLBACK_COURSES);
      } finally {
        setLoading(false);
      }
    }

    fetchCourses();
  }, []);

  const courses = allCourses.filter((course) => {
    const matchesLevel =
      selectedLevel === 'All' || (course.level || 'Advanced').toLowerCase() === selectedLevel.toLowerCase();
    const matchesSearch =
      !searchTerm.trim() ||
      (course.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (course.category || '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchesLevel && matchesSearch;
  });

  const guestLimit = courses.length > 2 ? 2 : Math.max(1, courses.length - 1);
  const isGuestRestricted = !authLoading && !user && courses.length > 1;
  const visibleCourses = isGuestRestricted ? courses.slice(0, guestLimit) : courses;
  const hiddenCount = Math.max(courses.length - visibleCourses.length, 0);

  return (
    <div className="bg-white text-black">
      <section className="max-w-6xl mx-auto px-4 sm:px-8 py-12 sm:py-16 flex flex-col gap-6">
        <div className="flex flex-col gap-3 max-w-2xl">
          <span className="eyebrow text-xs uppercase tracking-wider">Online Institute</span>
          <h1>Certified Professional Courses</h1>
          <p className="lead">
            Upskill with industry-aligned technical certificate programs taught by leading experts.
          </p>
        </div>

        {/* Search & Level Filter Toolbar */}
        <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-4 sm:p-5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#4B5563] absolute left-3.5 top-3.5" aria-hidden="true" />
            <input
              type="text"
              aria-label="Search courses by title or category"
              placeholder="Search courses by title or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-[#E5E7EB] pl-10 pr-4 py-2.5 text-sm text-black placeholder-[#4B5563] focus:outline-none focus:border-black min-h-[44px]"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {LEVELS.map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setSelectedLevel(level)}
                className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap border transition-colors min-h-[40px] ${
                  selectedLevel === level
                    ? 'bg-black text-white border-black'
                    : 'bg-white text-black border-[#E5E7EB] hover:border-black'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="swiss-grid">
        {loading && (
          <div className="col-span-12 py-16 text-center text-sm text-[#4B5563]">
            Loading published courses...
          </div>
        )}

        {error && !loading && (
          <div className="col-span-12 p-6 bg-[#F5F5F5] border border-[#DC2626] text-[#DC2626] text-sm flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>Failed to load courses: {error}</span>
          </div>
        )}

        {!loading && !error && courses.length === 0 && (
          <div className="col-span-12 py-16 text-center flex flex-col items-center gap-4 bg-[#F5F5F5] border border-[#E5E7EB] p-8">
            <div className="flex flex-col gap-1">
              <h3 className="font-bold text-black text-base">No Courses Found</h3>
              <p className="text-sm text-[#4B5563]">
                {searchTerm || selectedLevel !== 'All'
                  ? 'Try adjusting your search query or level filter.'
                  : 'Check back soon for new published courses.'}
              </p>
            </div>
            {(searchTerm || selectedLevel !== 'All') && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setSelectedLevel('All');
                }}
                className="button button--outline text-xs min-h-[44px]"
              >
                Reset Filters
              </button>
            )}
          </div>
        )}

        {!loading && visibleCourses.length > 0 && (
          <div className="col-span-12 flex flex-col gap-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {visibleCourses.map((course) => (
                <div key={course.id} className="bg-white border border-[#E5E7EB] flex flex-col justify-between">
                  <div className="h-44 bg-[#F5F5F5] border-b border-[#E5E7EB] overflow-hidden">
                    {course.image_url ? (
                      <img
                        src={course.image_url}
                        alt={course.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center p-4 text-xs font-medium text-[#4B5563]">
                        {course.category || course.level || 'Certified Program'}
                      </div>
                    )}
                  </div>
                  <div className="p-6 flex flex-col gap-4 flex-1 justify-between">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#4B5563] tabular-nums">
                        <span>
                          {course.duration || '12 Weeks'} · {course.level || 'Advanced'}
                          {course.mode ? ` · ${course.mode}` : ''}
                        </span>
                        {user ? (
                          <span className="font-bold text-[#DC2626]">
                            {course.fee === 0 || course.fee === '0' ? 'Free' : course.fee != null ? `₹${course.fee}` : course.price || 'Free'}
                          </span>
                        ) : (
                          <span className="font-medium text-[#4B5563]">Sign in for full details</span>
                        )}
                      </div>
                      <h3 className="text-lg font-bold text-black">{course.title}</h3>
                    </div>
                    <Link
                      to={`/courses/${course.id}`}
                      className="button button--outline text-xs py-2.5 px-4 w-full min-h-[44px]"
                    >
                      <span>{user ? 'View Course Syllabus' : 'View Course Preview'}</span>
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
                      Showing {visibleCourses.length} of {courses.length} Courses
                    </span>
                    <h2 className="text-lg font-bold text-black">
                      Sign in to view all {courses.length} online institute courses
                    </h2>
                    <p className="text-xs text-[#4B5563]">
                      {hiddenCount} more {hiddenCount === 1 ? 'course is' : 'courses are'} available in the full catalog after login.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsLoginModalOpen(true)}
                  className="button text-xs py-3 px-6 min-h-[44px] shrink-0"
                >
                  <span>View All Courses</span>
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
        title={`Sign in to View All ${courses.length} Courses`}
        subtitle="Sign in with your student account to unlock all online institute programs, tuition details, and full syllabi."
      />
    </div>
  );
};
