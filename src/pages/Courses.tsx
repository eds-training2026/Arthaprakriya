import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Clock, Award, ArrowRight, RefreshCw, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

const FALLBACK_COURSES = [
  { id: '101', title: 'Full-Stack Cloud Architecture with Supabase & React', duration: '12 Weeks', level: 'Advanced', price: '$499', image_url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=60' },
  { id: '102', title: 'Advanced PostgreSQL Database Design & Optimization', duration: '8 Weeks', level: 'Intermediate', price: '$349', image_url: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&auto=format&fit=crop&q=60' },
  { id: '103', title: 'Artificial Intelligence & Generative Models Engineering', duration: '10 Weeks', level: 'Advanced', price: '$599', image_url: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?w=800&auto=format&fit=crop&q=60' },
  { id: '104', title: 'Cybersecurity & Role-Based Access Control Systems', duration: '6 Weeks', level: 'Intermediate', price: '$299', image_url: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&auto=format&fit=crop&q=60' },
];

export const Courses: React.FC = () => {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCourses() {
      try {
        setLoading(true);
        setError(null);

        const { data, error: fetchError } = await supabase
          .from('courses')
          .select('id, title, duration, level, price, image_url, is_published')
          .eq('is_published', true);

        if (fetchError) throw fetchError;

        if (!data || data.length === 0) {
          setCourses(FALLBACK_COURSES);
        } else {
          setCourses(data);
        }
      } catch (err: any) {
        console.error('Error fetching courses:', err);
        setCourses(FALLBACK_COURSES);
      } finally {
        setLoading(false);
      }
    }

    fetchCourses();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <span className="text-xs font-mono uppercase tracking-wider text-emerald-400">Professional Programs</span>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Certified Professional Courses</h1>
        <p className="text-slate-400 text-xs">Upskill with industry-aligned technical certificate programs taught by leading experts.</p>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
          <p className="text-xs text-slate-400 font-mono">Loading published courses...</p>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="p-6 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-400 text-xs flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>Failed to load courses: {error}</span>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && courses.length === 0 && (
        <div className="py-20 text-center flex flex-col items-center gap-4 bg-slate-900/40 rounded-3xl border border-slate-800">
          <BookOpen className="w-12 h-12 text-slate-600" />
          <div className="flex flex-col gap-1">
            <h3 className="font-bold text-white text-base">No Courses Available</h3>
            <p className="text-xs text-slate-400">Check back soon for new published courses.</p>
          </div>
        </div>
      )}

      {/* Results Grid */}
      {!loading && courses.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6">
          {courses.map((course) => (
            <div key={course.id} className="bg-slate-900/60 border border-slate-800 rounded-3xl overflow-hidden shadow-xl flex flex-col group hover:border-emerald-500/50 transition-all">
              <div className="h-48 overflow-hidden relative bg-slate-800">
                <img src={course.image_url || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=60'} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute top-4 right-4 bg-slate-950/80 backdrop-blur-md px-3 py-1 rounded-full border border-slate-800 text-xs font-semibold text-emerald-400">
                  {course.price || '$499'}
                </div>
              </div>
              <div className="p-6 flex flex-col gap-4 flex-1 justify-between">
                <div className="flex flex-col gap-2">
                  <h3 className="text-lg font-bold text-white">{course.title}</h3>
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-emerald-400" /> {course.duration || '12 Weeks'}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1"><Award className="w-3.5 h-3.5 text-teal-400" /> {course.level || 'Advanced'}</span>
                  </div>
                </div>
                <Link 
                  to={`/courses/${course.id}`}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-emerald-600 text-white rounded-xl text-xs font-semibold transition-colors flex items-center justify-between group-hover:bg-emerald-600"
                >
                  <span>View Course Syllabus</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
