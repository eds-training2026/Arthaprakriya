import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../context/AuthContext';
import heroCampusBackdrop from '../assets/images/hero_campus_backdrop_1797106617843.jpg';
import { ScrollJourneyLine, ScrollHorizontalConnector } from '../components/common/ScrollJourneyLine';

export const Home: React.FC = () => {
  const { user } = useAuth();
  const pageRef = useRef<HTMLDivElement | null>(null);
  const [colleges, setColleges] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchHomeData() {
      try {
        setLoading(true);
        const [collegesRes, coursesRes] = await Promise.all([
          supabase.from('colleges').select('*').limit(3),
          supabase.from('courses').select('*').limit(3)
        ]);

        const collegeList = collegesRes.data && collegesRes.data.length > 0 ? collegesRes.data.filter(c => c.is_published !== false) : [
          { id: '1', name: 'Indian Institute of Management Ahmedabad', location: 'Ahmedabad, Gujarat', category: 'Management' },
          { id: '2', name: 'National Institute of Technology Trichy', location: 'Tiruchirappalli, Tamil Nadu', category: 'Engineering' },
          { id: '3', name: 'All India Institute of Medical Sciences', location: 'New Delhi', category: 'Medical' }
        ];

        const courseList = coursesRes.data && coursesRes.data.length > 0 ? coursesRes.data.filter(c => c.is_published !== false) : [
          { id: '101', title: 'Full-Stack Cloud Architecture with Supabase & React', duration: '12 Weeks', level: 'Advanced', fee: 499 },
          { id: '102', title: 'Advanced PostgreSQL Database Design & Optimization', duration: '8 Weeks', level: 'Intermediate', fee: 349 },
          { id: '103', title: 'Artificial Intelligence & Generative Models Engineering', duration: '10 Weeks', level: 'Advanced', fee: 599 }
        ];

        setColleges(collegeList.slice(0, 3));
        setCourses(courseList.slice(0, 3));
      } catch (err: any) {
        console.warn('Home fetch warning:', err.message);
        setColleges([
          { id: '1', name: 'Indian Institute of Management Ahmedabad', location: 'Ahmedabad, Gujarat', category: 'Management' }
        ]);
        setCourses([
          { id: '101', title: 'Full-Stack Cloud Architecture', duration: '12 Weeks', level: 'Advanced', fee: 499 }
        ]);
      } finally {
        setLoading(false);
      }
    }
    fetchHomeData();
  }, []);

  return (
    <div ref={pageRef} className="relative bg-white text-black">
      <ScrollJourneyLine containerRef={pageRef} />

      {/* Hero Section — 12-Column Asymmetric Grid Directly Over Crisp Campus Image */}
      <section className="relative overflow-hidden bg-[#111111]">
        <img
          src={heroCampusBackdrop}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/65 to-black/55"
        />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-8 py-14 sm:py-24 grid grid-cols-12 gap-8 items-end">
          <div className="col-span-12 md:col-span-8 flex flex-col gap-6">
            <div className="flex items-center gap-3">
              <span className="w-6 h-[2px] bg-[#DC2626] shrink-0" aria-hidden="true" />
              <span className="text-xs font-medium uppercase tracking-wider text-white">
                Education Consultancy &amp; Online Institute
              </span>
            </div>
            <h1 className="text-white max-w-2xl">
              Shape Your Future with World-Class Education
            </h1>
            <p className="text-lg sm:text-xl text-neutral-200 max-w-xl leading-relaxed">
              Explore partner colleges, master industry-leading professional courses, and secure your academic placement with our expert guidance.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/colleges"
                className="min-h-[44px] px-6 py-3 bg-[#DC2626] border border-[#DC2626] text-white text-sm font-medium inline-flex items-center gap-2 hover:bg-white hover:text-black hover:border-white transition-colors"
              >
                <span>Explore Colleges</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/courses"
                className="min-h-[44px] px-6 py-3 bg-transparent border border-white text-white text-sm font-medium inline-flex items-center justify-center hover:bg-[#DC2626] hover:border-[#DC2626] transition-colors"
              >
                View Courses
              </Link>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('open-quick-questions'))}
                className="text-sm font-medium text-white underline underline-offset-4 hover:text-[#DC2626] transition-colors px-2 py-2 min-h-[44px]"
              >
                Find My Path
              </button>
            </div>
          </div>

          <aside className="col-span-12 md:col-span-4 border-t md:border-t-0 md:border-l border-white/30 pt-6 md:pt-0 md:pl-8 flex flex-col gap-5 text-white">
            <span className="text-xs font-medium uppercase tracking-wider text-neutral-200">
              Platform Overview
            </span>
            <div className="grid grid-cols-2 gap-6">
              <div className="border-t border-white/30 pt-3">
                <span className="text-2xl sm:text-3xl font-bold text-white tabular-nums block">150+</span>
                <span className="text-xs text-neutral-200">Partner Colleges</span>
              </div>
              <div className="border-t border-white/30 pt-3">
                <span className="text-2xl sm:text-3xl font-bold text-white tabular-nums block">45,000+</span>
                <span className="text-xs text-neutral-200">Placed Students</span>
              </div>
              <div className="border-t border-white/30 pt-3">
                <span className="text-2xl sm:text-3xl font-bold text-white tabular-nums block">300+</span>
                <span className="text-xs text-neutral-200">Certified Courses</span>
              </div>
              <div className="border-t border-white/30 pt-3">
                <span className="text-2xl sm:text-3xl font-bold text-white tabular-nums block">98.4%</span>
                <span className="text-xs text-neutral-200">Success Rate</span>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* How It Works — Clear 4-Step Student Journey */}
      <section className="swiss-grid">
        <div className="aside flex flex-col gap-2">
          <span className="eyebrow text-xs uppercase tracking-wider">How It Works</span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-black">
            Four Steps From Goal to Admission
          </h2>
          <p className="text-sm text-[#4B5563]">
            A structured pathway designed for students and parents seeking clarity at every stage.
          </p>
        </div>

        <div className="main grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-[#E5E7EB] p-5 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-2">
              <span className="eyebrow text-xs tabular-nums">Step 01</span>
              <h3 className="text-sm font-bold text-black">Share Your Goal</h3>
              <p className="text-xs text-[#4B5563] leading-relaxed">
                Take our quick 4-question assessment to match your academic background and target stream.
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('open-quick-questions'))}
              className="text-xs font-semibold text-black underline underline-offset-4 hover:text-[#DC2626] w-fit text-left"
            >
              Start Assessment
            </button>
          </div>

          <div className="bg-white border border-[#E5E7EB] p-5 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-2">
              <span className="eyebrow text-xs tabular-nums">Step 02</span>
              <h3 className="text-sm font-bold text-black">Shortlist Options</h3>
              <p className="text-xs text-[#4B5563] leading-relaxed">
                Compare partner colleges and online institute programs filtered by your career track.
              </p>
            </div>
            <Link to="/colleges" className="text-xs font-semibold text-black underline underline-offset-4 hover:text-[#DC2626] w-fit">
              Browse Colleges
            </Link>
          </div>

          <div className="bg-white border border-[#E5E7EB] p-5 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-2">
              <span className="eyebrow text-xs tabular-nums">Step 03</span>
              <h3 className="text-sm font-bold text-black">Advisor Review</h3>
              <p className="text-xs text-[#4B5563] leading-relaxed">
                Get 1-on-1 guidance on entrance exams, eligibility checks, SOPs, and scholarship filings.
              </p>
            </div>
            <Link to="/consultancy" className="text-xs font-semibold text-black underline underline-offset-4 hover:text-[#DC2626] w-fit">
              Explore Guidance
            </Link>
          </div>

          <div className="bg-white border border-[#E5E7EB] p-5 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-2">
              <span className="eyebrow text-xs tabular-nums">Step 04</span>
              <h3 className="text-sm font-bold text-black">Track Progress</h3>
              <p className="text-xs text-[#4B5563] leading-relaxed">
                Save shortlisted institutions, view full syllabi, and track enquiries inside your student portal.
              </p>
            </div>
            <Link to={user ? '/dashboard' : '/signup'} className="text-xs font-semibold text-black underline underline-offset-4 hover:text-[#DC2626] w-fit">
              {user ? 'Open Dashboard' : 'Create Student Account'}
            </Link>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="swiss-grid">
        <div className="aside flex flex-col gap-2">
          <span className="eyebrow text-xs uppercase tracking-wider">Our Expertise</span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-black">
            Comprehensive Consultancy Services
          </h2>
        </div>
        <div className="main flex flex-col">
          <ScrollHorizontalConnector />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-6 flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-3">
                <span className="eyebrow text-xs tabular-nums">01</span>
                <h3 className="text-base font-bold text-black">College Admissions</h3>
                <p className="text-sm text-[#4B5563] leading-relaxed">
                  End-to-end application support, SOP review, scholarship guidance, and university matching.
                </p>
              </div>
              <Link to="/consultancy" className="text-xs font-semibold text-black underline underline-offset-4 hover:text-[#DC2626] w-fit">
                Explore Guidance
              </Link>
            </div>

            <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-6 flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-3">
                <span className="eyebrow text-xs tabular-nums">02</span>
                <h3 className="text-base font-bold text-black">Professional Courses</h3>
                <p className="text-sm text-[#4B5563] leading-relaxed">
                  Curated skill development programs designed to accelerate your career in tech, AI, and business.
                </p>
              </div>
              <Link to="/institute" className="text-xs font-semibold text-black underline underline-offset-4 hover:text-[#DC2626] w-fit">
                Visit Online Institute
              </Link>
            </div>

            <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-6 flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-3">
                <span className="eyebrow text-xs tabular-nums">03</span>
                <h3 className="text-base font-bold text-black">Counseling &amp; Enquiries</h3>
                <p className="text-sm text-[#4B5563] leading-relaxed">
                  Direct advisor consultations, entrance exam planning, and personalized admission roadmaps.
                </p>
              </div>
              <Link to="/contact#callback" className="text-xs font-semibold text-black underline underline-offset-4 hover:text-[#DC2626] w-fit">
                Request Callback
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Colleges */}
      <section className="swiss-grid">
        <div className="aside flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-2">
            <span className="eyebrow text-xs uppercase tracking-wider">Top Rated</span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-black">Featured Colleges</h2>
            <p className="text-sm text-[#4B5563]">
              Accredited institutions open for applications through our admissions desk.
            </p>
          </div>
          <Link to="/colleges" className="text-sm font-medium text-black underline underline-offset-4 hover:text-[#DC2626] w-fit">
            View All Colleges
          </Link>
        </div>

        <div className="main grid grid-cols-1 sm:grid-cols-3 gap-6">
          {loading ? (
            <div className="col-span-full py-8 text-sm text-[#4B5563]">Loading partner colleges...</div>
          ) : (
            colleges.map((college) => (
              <div key={college.id || college.name} className="bg-white border border-[#E5E7EB] flex flex-col justify-between">
                <div className="h-40 bg-[#F5F5F5] border-b border-[#E5E7EB] overflow-hidden">
                  {college.image_url || college.image ? (
                    <img
                      src={college.image_url || college.image}
                      alt={college.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center p-4 text-xs font-medium text-[#4B5563] text-center">
                      {college.category || 'Partner University'}
                    </div>
                  )}
                </div>
                <div className="p-5 flex flex-col gap-4 flex-1 justify-between">
                  <div className="flex flex-col gap-1.5">
                    <div className="text-xs text-[#4B5563]">
                      <span className="text-[#DC2626] font-medium">{college.category || 'University'}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{[college.city, college.state].filter(Boolean).join(', ') || college.location || 'Global'}</span>
                    </div>
                    <h3 className="text-base font-bold text-black">{college.name}</h3>
                  </div>
                  <Link
                    to={`/colleges/${college.id || 1}`}
                    className="button button--outline text-xs py-2 px-4 w-full"
                  >
                    <span>View Details</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Featured Courses */}
      <section className="swiss-grid">
        <div className="aside flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-2">
            <span className="eyebrow text-xs uppercase tracking-wider">Online Institute</span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-black">Popular Courses</h2>
            <p className="text-sm text-[#4B5563]">
              Structured technical and career readiness programs with mentor support.
            </p>
          </div>
          <Link to="/courses" className="text-sm font-medium text-black underline underline-offset-4 hover:text-[#DC2626] w-fit">
            View All Courses
          </Link>
        </div>

        <div className="main grid grid-cols-1 sm:grid-cols-3 gap-6">
          {loading ? (
            <div className="col-span-full py-8 text-sm text-[#4B5563]">Loading courses...</div>
          ) : (
            courses.map((course) => (
              <div key={course.id || course.title} className="bg-[#F5F5F5] border border-[#E5E7EB] flex flex-col justify-between">
                <div className="h-40 bg-white border-b border-[#E5E7EB] overflow-hidden">
                  {course.image_url || course.image ? (
                    <img
                      src={course.image_url || course.image}
                      alt={course.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center p-4 text-xs font-medium text-[#4B5563] text-center">
                      {course.level || 'Certified Program'}
                    </div>
                  )}
                </div>
                <div className="p-5 flex flex-col gap-4 flex-1 justify-between">
                  <div className="flex flex-col gap-1.5">
                    <div className="text-xs text-[#4B5563] tabular-nums">
                      <span>{course.duration || '12 Weeks'}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{course.level || 'Advanced'}</span>
                      {user ? (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span className="text-[#DC2626] font-medium">
                            {course.fee === 0 || course.fee === '0' ? 'Free' : course.fee != null ? `₹${course.fee}` : course.price || 'Free'}
                          </span>
                        </>
                      ) : (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span>Preview</span>
                        </>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-black line-clamp-2">{course.title}</h3>
                  </div>
                  <Link
                    to={`/courses/${course.id || 101}`}
                    className="button button--outline text-xs py-2 px-4 w-full"
                  >
                    <span>{user ? 'View Syllabus' : 'View Preview'}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Final Counseling Conversion Band */}
      <section className="swiss-grid bg-[#F5F5F5]">
        <div className="main flex flex-col gap-2">
          <span className="eyebrow text-xs uppercase tracking-wider">Free Academic Consultation</span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-black">
            Ready to build your admission or skill roadmap?
          </h2>
          <p className="text-sm text-[#4B5563] max-w-xl">
            Speak with our academic advisors for tailored college shortlisting, exam strategy, or online course recommendations.
          </p>
        </div>
        <div className="aside flex flex-col sm:flex-row md:flex-col items-stretch sm:items-center md:items-end justify-center gap-3">
          <Link to="/contact#callback" className="button text-xs py-3 px-6 min-h-[44px]">
            <span>Book Free Counseling</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('open-quick-questions'))}
            className="button button--outline text-xs py-3 px-6 min-h-[44px]"
          >
            Find My Path
          </button>
        </div>
      </section>
    </div>
  );
};
