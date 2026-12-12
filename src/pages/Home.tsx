import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, BookOpen, Shield, Award, ArrowRight, Sparkles, MapPin, Star, Clock } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

export const Home: React.FC = () => {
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
          { id: '1', name: 'Stanford Institute of Technology', location: 'California, USA', category: 'Engineering', rating: 4.9, image_url: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=60' },
          { id: '2', name: 'Cambridge Global University', location: 'Cambridge, UK', category: 'Medical', rating: 4.8, image_url: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&auto=format&fit=crop&q=60' },
          { id: '3', name: 'Zurich Polytechnic Academy', location: 'Zurich, Switzerland', category: 'Technology', rating: 4.9, image_url: 'https://images.unsplash.com/photo-1562774053-701939374585?w=800&auto=format&fit=crop&q=60' }
        ];

        const courseList = coursesRes.data && coursesRes.data.length > 0 ? coursesRes.data.filter(c => c.is_published !== false) : [
          { id: '101', title: 'Full-Stack Cloud Architecture with Supabase & React', duration: '12 Weeks', level: 'Advanced', price: '$499', image_url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=60' },
          { id: '102', title: 'Advanced PostgreSQL Database Design & Optimization', duration: '8 Weeks', level: 'Intermediate', price: '$349', image_url: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&auto=format&fit=crop&q=60' },
          { id: '103', title: 'Artificial Intelligence & Generative Models Engineering', duration: '10 Weeks', level: 'Advanced', price: '$599', image_url: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?w=800&auto=format&fit=crop&q=60' }
        ];

        setColleges(collegeList.slice(0, 3));
        setCourses(courseList.slice(0, 3));
      } catch (err: any) {
        console.warn('Home fetch warning:', err.message);
        setColleges([
          { id: '1', name: 'Stanford Institute of Technology', location: 'California, USA', category: 'Engineering', rating: 4.9, image_url: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=60' }
        ]);
        setCourses([
          { id: '101', title: 'Full-Stack Cloud Architecture', duration: '12 Weeks', level: 'Advanced', price: '$499', image_url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=60' }
        ]);
      } finally {
        setLoading(false);
      }
    }
    fetchHomeData();
  }, []);

  return (
    <div className="flex flex-col gap-16 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 border-b border-slate-800/80 bg-gradient-to-b from-slate-900/50 to-slate-950 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="flex flex-col gap-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold w-fit">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Global Education Consultancy</span>
            </div>
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-tight">
              Shape Your Future with World-Class Education
            </h1>
            <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
              Explore elite colleges, master industry-leading professional courses, and secure your academic placement with our expert guidance.
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
              <Link to="/colleges" className="px-6 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2">
                <span>Explore Colleges</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/courses" className="px-6 py-3.5 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold transition-all text-center">
                View Courses
              </Link>
            </div>
          </div>
          <div className="relative">
            <div className="bg-gradient-to-br from-emerald-500/20 to-teal-500/10 p-6 sm:p-8 rounded-3xl border border-emerald-500/30 backdrop-blur-xl flex flex-col gap-6 shadow-2xl">
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <span className="text-xs font-mono text-emerald-400 uppercase tracking-wider">EduNexus Consultancy Stats</span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="flex flex-col gap-1">
                  <span className="text-2xl font-extrabold text-white font-mono">150+</span>
                  <span className="text-xs text-slate-400">Partner Colleges</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-2xl font-extrabold text-white font-mono">45,000+</span>
                  <span className="text-xs text-slate-400">Placed Students</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-2xl font-extrabold text-white font-mono">300+</span>
                  <span className="text-xs text-slate-400">Certified Courses</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-2xl font-extrabold text-white font-mono">98.4%</span>
                  <span className="text-xs text-slate-400">Success Rate</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 w-full">
        <div className="flex flex-col gap-2 mb-8 text-center sm:text-left">
          <span className="text-xs font-mono uppercase tracking-wider text-emerald-400">Our Expertise</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Comprehensive Consultancy Services</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col gap-4 shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <GraduationCap className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">College Admissions</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              End-to-end application support, SOP review, scholarship guidance, and university matching.
            </p>
          </div>
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col gap-4 shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-teal-600/20 border border-teal-500/30 flex items-center justify-center text-teal-400">
              <BookOpen className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Professional Courses</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Curated skill development programs designed to accelerate your career in tech, AI, and business.
            </p>
          </div>
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col gap-4 shadow-xl sm:col-span-2 lg:col-span-1">
            <div className="w-12 h-12 rounded-2xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Visa & Compliance</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Expert student visa documentation, interview preparation, and pre-departure briefings.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Colleges */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 w-full flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-emerald-400">Top Rated</span>
            <h2 className="text-2xl font-extrabold text-white">Featured Colleges</h2>
          </div>
          <Link to="/colleges" className="text-xs font-semibold text-emerald-400 hover:underline flex items-center gap-1">
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {colleges.map((college) => (
            <div key={college.id || college.name} className="bg-slate-900/60 border border-slate-800 rounded-3xl overflow-hidden shadow-xl flex flex-col group hover:border-emerald-500/50 transition-all">
              <div className="h-48 overflow-hidden relative bg-slate-800">
                <img src={college.image_url || college.image || 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=60'} alt={college.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute top-4 right-4 bg-slate-950/80 backdrop-blur-md px-3 py-1 rounded-full border border-slate-800 flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <span>{college.rating || '4.8'}</span>
                </div>
              </div>
              <div className="p-6 flex flex-col gap-4 flex-1 justify-between">
                <div className="flex flex-col gap-2">
                  <span className="text-[10px] font-mono text-emerald-400 uppercase">{college.category || 'University'}</span>
                  <h3 className="text-lg font-bold text-white">{college.name}</h3>
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="truncate">{college.location || college.city || 'Global'}</span>
                  </div>
                </div>
                <Link 
                  to={`/colleges/${college.id || 1}`}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-emerald-600 text-white rounded-xl text-xs font-semibold transition-colors flex items-center justify-between group-hover:bg-emerald-600"
                >
                  <span>View Details</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Courses */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 w-full flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-emerald-400">Upskill</span>
            <h2 className="text-2xl font-extrabold text-white">Popular Courses</h2>
          </div>
          <Link to="/courses" className="text-xs font-semibold text-emerald-400 hover:underline flex items-center gap-1">
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div key={course.id || course.title} className="bg-slate-900/60 border border-slate-800 rounded-3xl overflow-hidden shadow-xl flex flex-col group hover:border-emerald-500/50 transition-all">
              <div className="h-48 overflow-hidden relative bg-slate-800">
                <img src={course.image_url || course.image || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=60'} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute top-4 right-4 bg-slate-950/80 backdrop-blur-md px-3 py-1 rounded-full border border-slate-800 text-xs font-semibold text-emerald-400">
                  {course.price || '$499'}
                </div>
              </div>
              <div className="p-6 flex flex-col gap-4 flex-1 justify-between">
                <div className="flex flex-col gap-2">
                  <h3 className="text-lg font-bold text-white line-clamp-2">{course.title}</h3>
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-emerald-400" /> {course.duration || '12 Weeks'}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1"><Award className="w-3.5 h-3.5 text-teal-400" /> {course.level || 'Advanced'}</span>
                  </div>
                </div>
                <Link 
                  to={`/courses/${course.id || 101}`}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-emerald-600 text-white rounded-xl text-xs font-semibold transition-colors flex items-center justify-between group-hover:bg-emerald-600"
                >
                  <span>View Syllabus</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
