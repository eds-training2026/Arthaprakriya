import React, { useEffect, useState } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Heart, Lock, FileText, ArrowRight } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../context/AuthContext';

const FALLBACK_TOPICS = [
  { id: 1, title: 'Module 1: Core Foundations & Architecture Principles', sort_order: 1 },
  { id: 2, title: 'Module 2: Applied Engineering & Database Design', sort_order: 2 },
  { id: 3, title: 'Module 3: Authentication, Security & Role-Based Controls', sort_order: 3 },
  { id: 4, title: 'Module 4: Capstone Project & Production Deployment', sort_order: 4 },
];

const getPreviewExcerpt = (text?: string | null, maxLength = 120): string => {
  const source = (text || 'Comprehensive professional certificate course designed for career advancement.').trim();
  if (source.length <= maxLength) return source;
  const sliced = source.slice(0, maxLength);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 40 ? sliced.slice(0, lastSpace) : sliced).trim()}...`;
};

export const CourseDetail: React.FC = () => {
  const { id } = useParams();
  const location = useLocation();
  const { user, loading: authLoading } = useAuth();
  const [course, setCourse] = useState<any>(null);
  const [topics, setTopics] = useState<any[]>([]);
  const [totalTopicsCount, setTotalTopicsCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [isRegistered, setIsRegistered] = useState<boolean>(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading || !id) return;

    let cancelled = false;

    async function fetchCourseDetail() {
      try {
        setLoading(true);

        if (!user) {
          const [courseRes, previewTopicsRes] = await Promise.all([
            supabase
              .from('courses')
              .select('id, title, category, duration, level, mode, description')
              .eq('id', id)
              .single(),
            supabase
              .from('course_topics')
              .select('id, title, sort_order', { count: 'exact' })
              .eq('course_id', id)
              .order('sort_order', { ascending: true })
              .limit(1),
          ]);

          if (cancelled) return;

          if (courseRes.error) {
            setCourse({
              id: id || '101',
              title: 'Full-Stack Cloud Architecture with Supabase & React',
              duration: '12 Weeks',
              level: 'Advanced',
              description:
                'Master full-stack web engineering by building production-grade React applications powered by Supabase, PostgreSQL databases, and role-based security policies.',
            });
          } else {
            setCourse(courseRes.data);
          }

          if (previewTopicsRes.data && previewTopicsRes.data.length > 0) {
            setTopics(previewTopicsRes.data);
            setTotalTopicsCount(previewTopicsRes.count ?? previewTopicsRes.data.length);
          } else {
            setTopics([FALLBACK_TOPICS[0]]);
            setTotalTopicsCount(FALLBACK_TOPICS.length);
          }
          setIsSaved(false);
          setIsRegistered(false);
          return;
        }

        const [courseRes, topicsRes, savedCheck, regCheck] = await Promise.all([
          supabase.from('courses').select('*').eq('id', id).single(),
          supabase.from('course_topics').select('*').eq('course_id', id).order('sort_order', { ascending: true }),
          supabase.from('saved_courses').select('course_id').eq('user_id', user.id).eq('course_id', id).maybeSingle(),
          supabase.from('course_registrations').select('id').eq('user_id', user.id).eq('course_id', id).maybeSingle(),
        ]);

        if (cancelled) return;

        if (courseRes.error) {
          setCourse({
            id: id || '101',
            title: 'Full-Stack Cloud Architecture with Supabase & React',
            duration: '12 Weeks',
            level: 'Advanced',
            fee: 499,
            description:
              'Master full-stack web engineering by building production-grade React applications powered by Supabase, PostgreSQL databases, and role-based security policies.',
          });
        } else {
          setCourse(courseRes.data);
        }

        if (topicsRes.data && topicsRes.data.length > 0) {
          setTopics(topicsRes.data);
          setTotalTopicsCount(topicsRes.data.length);
        } else {
          setTopics(FALLBACK_TOPICS);
          setTotalTopicsCount(FALLBACK_TOPICS.length);
        }

        setIsSaved(Boolean(savedCheck.data));
        setIsRegistered(Boolean(regCheck.data));
      } catch {
        if (cancelled) return;
        setCourse({
          id: id || '101',
          title: 'Full-Stack Cloud Architecture with Supabase & React',
          duration: '12 Weeks',
          level: 'Advanced',
          ...(user ? { fee: 499 } : {}),
          description: 'Master full-stack web engineering by building production-grade React applications.',
        });
        setTopics(user ? FALLBACK_TOPICS : [FALLBACK_TOPICS[0]]);
        setTotalTopicsCount(FALLBACK_TOPICS.length);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchCourseDetail();

    return () => {
      cancelled = true;
    };
  }, [id, user, authLoading]);

  const handleToggleSave = async () => {
    if (!user) {
      setMessage('Please log in to save courses to your dashboard.');
      return;
    }

    try {
      if (isSaved) {
        await supabase.from('saved_courses').delete().eq('user_id', user.id).eq('course_id', id);
        setIsSaved(false);
        setMessage('Removed from saved courses');
      } else {
        await supabase.from('saved_courses').insert({ user_id: user.id, course_id: id });
        setIsSaved(true);
        setMessage('Course saved to your dashboard.');
      }
      setTimeout(() => setMessage(null), 3000);
    } catch (err: any) {
      setMessage('Error updating saved courses: ' + err.message);
    }
  };

  const handleRegisterInterest = async () => {
    if (!user) {
      setMessage('Please log in to register your interest in this course.');
      return;
    }

    try {
      const { error } = await supabase.from('course_registrations').insert({
        user_id: user.id,
        course_id: id,
        status: 'interested',
      });

      if (error) throw error;
      setIsRegistered(true);
      setMessage('Interest registered successfully. Our advisor will contact you.');
      setTimeout(() => setMessage(null), 4000);
    } catch (err: any) {
      setMessage('Error registering interest: ' + err.message);
    }
  };

  if (loading || authLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-24 text-center text-sm text-[#4B5563]">
        Loading course details...
      </div>
    );
  }

  const lockedTopicsCount = Math.max(totalTopicsCount - topics.length, 0);

  return (
    <div className="bg-white text-black">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 pt-8 pb-4">
        <Link to="/courses" className="inline-flex items-center gap-2 text-xs font-medium text-[#4B5563] hover:text-[#DC2626] min-h-[40px]">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Courses</span>
        </Link>
      </div>

      <section className="max-w-6xl mx-auto px-4 sm:px-8 pb-12 grid grid-cols-12 gap-8 items-start">
        <div className="col-span-12 md:col-span-8 flex flex-col gap-3">
          <div className="text-xs text-[#4B5563] tabular-nums">
            <span className="eyebrow uppercase tracking-wider">
              {course?.category || 'Professional Program'}
            </span>
            <span aria-hidden="true"> · </span>
            <span>{course?.duration || '12 Weeks'}</span>
            <span aria-hidden="true"> · </span>
            <span>{course?.level || 'Advanced'}</span>
            {course?.mode && (
              <>
                <span aria-hidden="true"> · </span>
                <span>{course.mode}</span>
              </>
            )}
          </div>
          <h1>{course?.title}</h1>
        </div>

        <div className="col-span-12 md:col-span-4 flex flex-col md:items-end gap-3">
          {user ? (
            <>
              <span className="text-2xl font-bold text-[#DC2626] tabular-nums">
                {course?.fee === 0 || course?.fee === '0' ? 'Free' : course?.fee != null ? `₹${course.fee}` : course?.price || 'Free'}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleSave}
                  aria-label={isSaved ? 'Remove course from saved' : 'Save course'}
                  className={`button ${isSaved ? '' : 'button--outline'} text-xs py-2.5 px-3.5 min-h-[44px]`}
                >
                  <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
                </button>
                <Link
                  to={`/contact?courseId=${encodeURIComponent(course?.id || id || '')}`}
                  className="button button--outline text-xs py-2.5 px-4 min-h-[44px]"
                >
                  Enquire
                </Link>
                <button
                  type="button"
                  onClick={handleRegisterInterest}
                  disabled={isRegistered}
                  className="button text-xs py-2.5 px-4 min-h-[44px] disabled:opacity-50"
                >
                  {isRegistered ? 'Interest Registered' : 'Register Interest'}
                </button>
              </div>
            </>
          ) : (
            <div className="w-full md:w-auto flex flex-col md:items-end gap-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#DC2626]">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Course Preview Only</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to="/login"
                  state={{ from: location }}
                  className="button text-xs py-2.5 px-4 min-h-[44px]"
                >
                  <span>Sign In to View All</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
                <Link
                  to="/signup"
                  state={{ from: location }}
                  className="button button--outline text-xs py-2.5 px-4 min-h-[44px]"
                >
                  Create Account
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {message && (
        <div className="max-w-6xl mx-auto px-4 sm:px-8 pb-6">
          <div className="p-3.5 bg-[#F5F5F5] border border-black text-xs text-black font-medium">
            {message}
          </div>
        </div>
      )}

      <section className="swiss-grid">
        <div className="main flex flex-col gap-5">
          <h2 className="text-xl font-bold text-black">
            {user ? 'Course Overview' : 'Course Preview'}
          </h2>
          <p className="text-sm text-[#4B5563] leading-relaxed">
            {user
              ? course?.description || 'Comprehensive professional certificate course designed for career advancement.'
              : getPreviewExcerpt(course?.description)}
          </p>

          {user && course?.brochure_url && (
            <div className="pt-2">
              <a
                href={course.brochure_url}
                target="_blank"
                rel="noopener noreferrer"
                className="button button--outline text-xs py-2.5 px-4 min-h-[44px] inline-flex items-center gap-2"
              >
                <FileText className="w-4 h-4" aria-hidden="true" />
                <span>Download Course Brochure</span>
              </a>
            </div>
          )}

          {!user && (
            <div className="mt-2 p-6 bg-[#F5F5F5] border border-[#000000] flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <Lock className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="flex flex-col gap-1.5">
                  <span className="eyebrow text-xs uppercase tracking-wider">Student Access Required</span>
                  <h3 className="text-base font-bold text-black">
                    Sign in to unlock full course details
                  </h3>
                  <p className="text-xs text-[#4B5563] leading-relaxed">
                    Create a free student account or sign in to view the complete course overview, full module-by-module syllabus, tuition fees, downloadable brochure, and enrollment options.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/login"
                  state={{ from: location }}
                  className="button text-xs py-2.5 px-5 min-h-[44px]"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  state={{ from: location }}
                  className="button button--outline text-xs py-2.5 px-5 min-h-[44px]"
                >
                  Create Free Account
                </Link>
              </div>
            </div>
          )}
        </div>

        <aside className="aside bg-[#F5F5F5] border border-[#E5E7EB] p-6 flex flex-col gap-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-black border-b border-[#E5E7EB] pb-3">
            {user ? `Syllabus Topics (${topics.length})` : 'Syllabus Preview'}
          </h3>
          <ul className="space-y-3 text-xs">
            {topics.map((topic, index) => (
              <li key={topic.id || index} className="flex items-start gap-2.5 pb-2.5 border-b border-[#E5E7EB] last:border-b-0 last:pb-0">
                <span className="eyebrow tabular-nums shrink-0">0{index + 1}.</span>
                <span className="text-black font-medium">{topic.title}</span>
              </li>
            ))}
          </ul>

          {!user && (
            <div className="pt-3 border-t border-[#E5E7EB] flex flex-col gap-3">
              <div className="flex items-start gap-2 text-xs text-[#4B5563]">
                <Lock className="w-3.5 h-3.5 text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  {lockedTopicsCount > 0
                    ? `${lockedTopicsCount} additional syllabus ${lockedTopicsCount === 1 ? 'module is' : 'modules are'} locked for guests.`
                    : 'Full syllabus modules, fees, and course materials are locked for guests.'}
                </span>
              </div>
              <Link
                to="/login"
                state={{ from: location }}
                className="button button--outline text-xs py-2 px-4 w-full min-h-[44px]"
              >
                Sign In for Full Syllabus
              </Link>
            </div>
          )}
        </aside>
      </section>
    </div>
  );
};
