import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Lock } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../context/AuthContext';
import { LoginModal } from '../components/common/LoginModal';

const FALLBACK_COURSES = [
  { id: 'e3fd87b4-65a8-44df-858b-6a2be8e94dab', title: 'Career Guidance Foundation', duration: '6 Weeks', level: 'Beginner', mode: 'Online', fee: 0 },
  { id: 'ecf91ce1-88d7-4a98-8d37-2ebfe931077a', title: 'Entrance Exam Preparation Basics', duration: '8 Weeks', level: 'Intermediate', mode: 'Online', fee: 199 },
];

export const Institute: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  const [courses, setCourses] = useState<any[]>([]);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);

  useEffect(() => {
    async function loadCourses() {
      try {
        const { data, error } = await supabase
          .from('courses')
          .select('id, title, duration, level, mode, fee, is_published')
          .eq('is_published', true);

        if (!error && data && data.length > 0) {
          setCourses(data);
        } else {
          setCourses(FALLBACK_COURSES);
        }
      } catch {
        setCourses(FALLBACK_COURSES);
      }
    }
    loadCourses();
  }, []);

  const guestLimit = courses.length > 2 ? 2 : Math.max(1, courses.length - 1);
  const isGuestRestricted = !authLoading && !user && courses.length > 1;
  const visibleCourses = isGuestRestricted ? courses.slice(0, guestLimit) : courses;
  const hiddenCount = Math.max(courses.length - visibleCourses.length, 0);

  return (
    <div className="bg-white text-black">
      {/* Header Band */}
      <section className="max-w-6xl mx-auto px-4 sm:px-8 py-12 sm:py-16 grid grid-cols-12 gap-8 items-end">
        <div className="col-span-12 md:col-span-8 flex flex-col gap-4">
          <span className="eyebrow text-xs uppercase tracking-wider">Online Institute</span>
          <h1>Industry-Ready Programs & Mentorship</h1>
          <p className="lead max-w-2xl">
            Build job-ready foundations and prepare for competitive entrance exams through structured syllabi, live mentor sessions, and verified certifications.
          </p>
        </div>

        <div className="col-span-12 md:col-span-4 flex flex-col sm:flex-row md:flex-col gap-3">
          {isGuestRestricted ? (
            <button
              type="button"
              onClick={() => setIsLoginModalOpen(true)}
              className="button text-sm min-h-[44px]"
            >
              <span>View All Courses ({courses.length})</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <Link to="/courses" className="button text-sm min-h-[44px]">
              <span>Explore Full Catalog</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          )}
          <Link to="/contact" className="button button--outline text-sm min-h-[44px]">
            Enquire Now
          </Link>
        </div>
      </section>

      {/* Learning Tracks */}
      <section className="swiss-grid">
        <div className="aside flex flex-col gap-2">
          <span className="eyebrow text-xs uppercase tracking-wider">Training Tracks</span>
          <h2 className="text-2xl font-bold tracking-tight text-black">Choose Your Format</h2>
          <p className="text-sm text-[#4B5563]">
            Two focused pathways built for exam aspirants and working learners.
          </p>
        </div>

        <div className="main grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="bg-white border border-[#000000] p-6 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-2">
              <span className="eyebrow text-xs uppercase tracking-wider">Track 01 · Exam Readiness</span>
              <h3 className="text-lg font-bold text-black">Competitive Entrance Preparation</h3>
              <p className="text-sm text-[#4B5563] leading-relaxed">
                Timed mock drills, concept revision modules, and counseling strategy for national and international entrance tests.
              </p>
            </div>
            <ul className="pt-3 border-t border-[#E5E7EB] space-y-1.5 text-xs text-black font-medium">
              <li>• Structured weekly study schedules</li>
              <li>• Doubt-clearing sessions with mentors</li>
            </ul>
          </div>

          <div className="bg-white border border-[#000000] p-6 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-2">
              <span className="eyebrow text-xs uppercase tracking-wider">Track 02 · Career Skills</span>
              <h3 className="text-lg font-bold text-black">Technical &amp; Professional Certifications</h3>
              <p className="text-sm text-[#4B5563] leading-relaxed">
                Hands-on cohorts covering modern software engineering, databases, AI systems, and career readiness.
              </p>
            </div>
            <ul className="pt-3 border-t border-[#E5E7EB] space-y-1.5 text-xs text-black font-medium">
              <li>• Practical capstone assignments</li>
              <li>• Verified completion certificates</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Learning Pillars */}
      <section className="swiss-grid">
        <div className="aside flex flex-col gap-2">
          <span className="eyebrow text-xs uppercase tracking-wider">Methodology</span>
          <h2 className="text-2xl font-bold tracking-tight text-black">Inside Every Cohort</h2>
        </div>
        <div className="main grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-6 flex flex-col gap-3">
            <span className="eyebrow text-xs tabular-nums">01</span>
            <h3 className="text-base font-bold text-black">Structured Online Curriculum</h3>
            <p className="text-sm text-[#4B5563] leading-relaxed">
              Module-by-module topics designed by educators and industry practitioners for measurable progress.
            </p>
          </div>
          <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-6 flex flex-col gap-3">
            <span className="eyebrow text-xs tabular-nums">02</span>
            <h3 className="text-base font-bold text-black">Mentor Support &amp; Doubt Clearing</h3>
            <p className="text-sm text-[#4B5563] leading-relaxed">
              Direct guidance from advisors and instructors to keep your preparation and project milestones on schedule.
            </p>
          </div>
          <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-6 flex flex-col gap-3">
            <span className="eyebrow text-xs tabular-nums">03</span>
            <h3 className="text-base font-bold text-black">Verified Completion Certificates</h3>
            <p className="text-sm text-[#4B5563] leading-relaxed">
              Showcase completed training and practical readiness across university and career applications.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="swiss-grid">
        <div className="aside flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-2">
            <span className="eyebrow text-xs uppercase tracking-wider">Available Now</span>
            <h2 className="text-2xl font-bold tracking-tight text-black">Featured Institute Courses</h2>
          </div>
          {isGuestRestricted ? (
            <button
              type="button"
              onClick={() => setIsLoginModalOpen(true)}
              className="text-sm font-medium text-black underline underline-offset-4 hover:text-[#DC2626] w-fit text-left"
            >
              View All Courses
            </button>
          ) : (
            <Link to="/courses" className="text-sm font-medium text-black underline underline-offset-4 hover:text-[#DC2626] w-fit">
              All Courses
            </Link>
          )}
        </div>

        <div className="main flex flex-col gap-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {visibleCourses.map((course) => (
              <div key={course.id} className="bg-white border border-[#E5E7EB] p-6 flex flex-col justify-between gap-5">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-[#4B5563] font-medium">
                      {course.level || 'Program'} · {course.duration || 'Flexible'}
                    </span>
                    {user ? (
                      <span className="font-bold text-[#DC2626] tabular-nums">
                        {course.fee === 0 || course.fee === '0' ? 'Free' : course.fee != null ? `₹${course.fee}` : course.price || 'Contact'}
                      </span>
                    ) : (
                      <span className="font-medium text-[#4B5563]">Preview</span>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-black">{course.title}</h3>
                </div>

                <div className="flex items-center gap-3">
                  <Link
                    to={`/courses/${course.id}`}
                    className="button button--outline text-xs py-2 px-4 flex-1"
                  >
                    <span>{user ? 'View Syllabus' : 'View Preview'}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    to={`/contact?courseId=${encodeURIComponent(course.id)}`}
                    className="button text-xs py-2 px-4"
                  >
                    Enquire
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {isGuestRestricted && hiddenCount > 0 && (
            <div className="bg-[#F5F5F5] border border-[#000000] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Lock className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="flex flex-col gap-1">
                  <span className="eyebrow text-xs uppercase tracking-wider tabular-nums">
                    Showing {visibleCourses.length} of {courses.length} Courses
                  </span>
                  <h3 className="text-base font-bold text-black">
                    Sign in to view all {courses.length} institute courses
                  </h3>
                  <p className="text-xs text-[#4B5563]">
                    {hiddenCount} more {hiddenCount === 1 ? 'program is' : 'programs are'} locked for guests.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsLoginModalOpen(true)}
                className="button text-xs py-2.5 px-5 min-h-[44px] shrink-0"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </section>

      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        title={`Sign in to View All ${courses.length} Courses`}
        subtitle="Sign in with your student account to unlock all online institute courses, tuition details, and complete syllabi."
      />
    </div>
  );
};
