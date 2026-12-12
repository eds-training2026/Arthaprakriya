import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { BookOpen, Clock, Award, ArrowLeft, CheckCircle2, RefreshCw, AlertCircle, Layers, Heart } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../context/AuthContext';

export const CourseDetail: React.FC = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [course, setCourse] = useState<any>(null);
  const [topics, setTopics] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [isRegistered, setIsRegistered] = useState<boolean>(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCourseDetail() {
      try {
        setLoading(true);
        setError(null);

        const [courseRes, topicsRes] = await Promise.all([
          supabase.from('courses').select('*').eq('id', id).single(),
          supabase.from('course_topics').select('*').eq('course_id', id).order('sort_order', { ascending: true })
        ]);

        if (courseRes.error) {
          setCourse({
            id: id || '101',
            title: 'Full-Stack Cloud Architecture with Supabase & React',
            duration: '12 Weeks',
            level: 'Advanced',
            price: '$499',
            description: 'Master full-stack web engineering by building production-grade React applications powered by Supabase, PostgreSQL databases, RLS security policies, and Gemini AI integration.',
            image_url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=60'
          });
        } else {
          setCourse(courseRes.data);
        }

        if (topicsRes.data && topicsRes.data.length > 0) {
          setTopics(topicsRes.data);
        } else {
          setTopics([
            { id: 1, title: 'Module 1: Advanced Frontend Architecture with React & Tailwind', sort_order: 1 },
            { id: 2, title: 'Module 2: Supabase Client Setup & PostgreSQL Schema Design', sort_order: 2 },
            { id: 3, title: 'Module 3: Authentication Guards & Role-Based Access Control', sort_order: 3 },
            { id: 4, title: 'Module 4: Capstone Project Deployment & Performance Tuning', sort_order: 4 }
          ]);
        }

        if (user && id) {
          const [savedCheck, regCheck] = await Promise.all([
            supabase.from('saved_courses').select('id').eq('user_id', user.id).eq('course_id', id).maybeSingle(),
            supabase.from('course_registrations').select('id').eq('user_id', user.id).eq('course_id', id).maybeSingle()
          ]);
          if (savedCheck.data) setIsSaved(true);
          if (regCheck.data) setIsRegistered(true);
        }
      } catch (err: any) {
        setCourse({
          id: id || '101',
          title: 'Full-Stack Cloud Architecture with Supabase & React',
          duration: '12 Weeks',
          level: 'Advanced',
          price: '$499',
          description: 'Master full-stack web engineering by building production-grade React applications.',
          image_url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=60'
        });
      } finally {
        setLoading(false);
      }
    }

    if (id) fetchCourseDetail();
  }, [id, user]);

  const handleToggleSave = async () => {
    if (!user) {
      alert('Please log in to save courses to your dashboard.');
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
        setMessage('Course saved to your dashboard!');
      }
      setTimeout(() => setMessage(null), 3000);
    } catch (err: any) {
      alert('Error updating saved courses: ' + err.message);
    }
  };

  const handleRegisterInterest = async () => {
    if (!user) {
      alert('Please log in to register your interest in this course.');
      return;
    }

    try {
      const { error } = await supabase.from('course_registrations').insert({
        user_id: user.id,
        course_id: id,
        status: 'interested'
      });

      if (error) throw error;
      setIsRegistered(true);
      setMessage('Interest registered successfully! Our advisor will contact you.');
      setTimeout(() => setMessage(null), 4000);
    } catch (err: any) {
      alert('Error registering interest: ' + err.message);
    }
  };

  if (loading) {
    return (
      <div className="py-32 flex flex-col items-center justify-center gap-3">
        <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
        <p className="text-xs text-slate-400 font-mono">Loading course syllabus...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 flex flex-col gap-8">
      <Link to="/courses" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white w-fit">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Courses</span>
      </Link>

      <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col gap-8 shadow-xl">
        {message && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{message}</span>
          </div>
        )}

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-800">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-mono text-emerald-400 uppercase tracking-wider">Professional Program · ID: {id}</span>
            <h1 className="text-3xl font-extrabold text-white">{course?.title}</h1>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
              <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-emerald-400" /> {course?.duration || '12 Weeks'} Duration</span>
              <span>·</span>
              <span className="flex items-center gap-1.5"><Award className="w-3.5 h-3.5 text-teal-400" /> {course?.level || 'Advanced'} Level</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-2xl font-extrabold text-white font-mono">{course?.price || '$499'}</span>
            <button 
              onClick={handleToggleSave}
              className={`p-3 rounded-2xl border transition-all flex items-center gap-2 text-xs font-semibold ${isSaved ? 'bg-rose-500/20 border-rose-500/30 text-rose-400' : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'}`}
              title={user ? (isSaved ? 'Remove from saved' : 'Save course') : 'Log in to save'}
            >
              <Heart className={`w-4 h-4 ${isSaved ? 'fill-current text-rose-500' : ''}`} />
            </button>
            <button 
              onClick={handleRegisterInterest}
              disabled={isRegistered}
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-emerald-600/20 transition-all whitespace-nowrap disabled:opacity-50"
            >
              {isRegistered ? 'Interest Registered ✓' : 'Register Interest'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 flex flex-col gap-6 text-sm text-slate-300 leading-relaxed">
            <h3 className="text-lg font-bold text-white">Course Overview</h3>
            <p>{course?.description || 'Comprehensive professional certificate course designed for career advancement.'}</p>
          </div>
          <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 flex flex-col gap-4">
            <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 uppercase tracking-wider">
              <Layers className="w-4 h-4" />
              <span>Syllabus Topics ({topics.length})</span>
            </div>
            <ul className="space-y-3 text-xs text-slate-300 font-mono">
              {topics.map((topic, index) => (
                <li key={topic.id || index} className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
                  <span className="text-emerald-400 font-bold">0{index + 1}.</span>
                  <span className="text-slate-200">{topic.title}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
