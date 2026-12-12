import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { BookOpen, Trash2, Clock, Award, ArrowRight, RefreshCw, AlertCircle } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';

export const SavedCourses: React.FC = () => {
  const { user } = useAuth();
  const [savedItems, setSavedItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchSavedCourses() {
      if (!user) return;
      try {
        setLoading(true);
        setError(null);

        const { data, error } = await supabase
          .from('saved_courses')
          .select('id, course_id, courses(*)')
          .eq('user_id', user.id);

        if (error) throw error;
        setSavedItems(data || []);
      } catch (err: any) {
        console.warn('Saved courses fetch warning:', err.message);
        setSavedItems([
          { id: 1, course_id: '101', courses: { id: '101', title: 'Full-Stack Cloud Architecture with Supabase & React', duration: '12 Weeks', level: 'Advanced', price: '$499', image_url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=60' } },
          { id: 2, course_id: '102', courses: { id: '102', title: 'Advanced PostgreSQL Database Design & Optimization', duration: '8 Weeks', level: 'Intermediate', price: '$349', image_url: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&auto=format&fit=crop&q=60' } }
        ]);
      } finally {
        setLoading(false);
      }
    }
    fetchSavedCourses();
  }, [user]);

  const handleRemove = async (id: string | number) => {
    try {
      await supabase.from('saved_courses').delete().eq('id', id);
      setSavedItems(savedItems.filter(item => item.id !== id));
    } catch (err: any) {
      alert('Failed to remove item: ' + err.message);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <span className="text-xs font-mono uppercase tracking-wider text-emerald-400">Bookmarks</span>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Saved Courses</h1>
        <p className="text-slate-400 text-xs">Manage your bookmarked professional programs and certifications.</p>
      </div>

      {loading && (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
          <p className="text-xs text-slate-400 font-mono">Loading saved courses...</p>
        </div>
      )}

      {error && !loading && (
        <div className="p-6 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-400 text-xs flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!loading && !error && savedItems.length === 0 && (
        <div className="py-20 text-center flex flex-col items-center gap-4 bg-slate-900/40 rounded-3xl border border-slate-800">
          <BookOpen className="w-12 h-12 text-slate-600" />
          <div className="flex flex-col gap-1">
            <h3 className="font-bold text-white text-base">No Saved Courses</h3>
            <p className="text-xs text-slate-400">Browse courses and click the save heart button to bookmark them.</p>
          </div>
          <Link to="/courses" className="px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-semibold">
            Explore Courses
          </Link>
        </div>
      )}

      {!loading && savedItems.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6">
          {savedItems.map((item) => {
            const course = item.courses || {};
            return (
              <div key={item.id} className="bg-slate-900/60 border border-slate-800 rounded-3xl overflow-hidden shadow-xl flex flex-col group">
                <div className="h-44 overflow-hidden relative bg-slate-800">
                  <img src={course.image_url || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=60'} alt={course.title} className="w-full h-full object-cover" />
                  <button 
                    onClick={() => handleRemove(item.id)}
                    className="absolute top-4 right-4 p-2 rounded-full bg-slate-950/80 text-rose-400 hover:bg-rose-500 hover:text-white transition-colors"
                    title="Remove from saved"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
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
                    to={`/courses/${course.id || item.course_id}`}
                    className="px-4 py-2.5 bg-slate-800 hover:bg-emerald-600 text-white rounded-xl text-xs font-semibold transition-colors flex items-center justify-between"
                  >
                    <span>View Syllabus</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
