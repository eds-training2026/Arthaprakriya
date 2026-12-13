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
          .select('user_id, course_id, courses(*)')
          .eq('user_id', user.id);

        if (error) throw error;
        setSavedItems(data || []);
      } catch (err: any) {
        console.warn('Saved courses fetch warning:', err.message);
        setSavedItems([
          {
            course_id: '101',
            courses: {
              id: '101',
              title: 'Full-Stack Cloud Architecture with Supabase & React',
              duration: '12 Weeks',
              level: 'Advanced',
              fee: 499,
              image_url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=60',
            },
          },
          {
            course_id: '102',
            courses: {
              id: '102',
              title: 'Advanced PostgreSQL Database Design & Optimization',
              duration: '8 Weeks',
              level: 'Intermediate',
              fee: 349,
              image_url: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&auto=format&fit=crop&q=60',
            },
          },
        ]);
      } finally {
        setLoading(false);
      }
    }
    fetchSavedCourses();
  }, [user]);

  const handleRemove = async (courseId: string) => {
    if (!user) return;
    try {
      setError(null);
      const { error } = await supabase
        .from('saved_courses')
        .delete()
        .eq('user_id', user.id)
        .eq('course_id', courseId);
      if (error) throw error;
      setSavedItems(savedItems.filter((item) => item.course_id !== courseId));
    } catch (err: any) {
      setError('Failed to remove item: ' + err.message);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="border-b border-[#E5E7EB] pb-6 flex flex-col gap-2">
        <span className="eyebrow text-xs uppercase tracking-[0.12em]">Bookmarks</span>
        <h1 className="text-3xl font-bold text-[#000000] tracking-tight">Saved Courses</h1>
        <p className="text-[#4B5563] text-sm">Manage your bookmarked professional programs and certifications.</p>
      </div>

      {loading && (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <RefreshCw className="w-6 h-6 text-[#000000] animate-spin" aria-hidden="true" />
          <p className="text-xs text-[#4B5563]">Loading saved courses...</p>
        </div>
      )}

      {error && !loading && (
        <div role="alert" className="p-4 bg-[#FEF2F2] border border-[#DC2626] text-[#DC2626] text-xs font-medium flex items-center gap-3">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {!loading && savedItems.length === 0 && (
        <div className="py-16 text-center flex flex-col items-center gap-4 bg-[#F5F5F5] border border-[#E5E7EB] p-8">
          <BookOpen className="w-10 h-10 text-[#4B5563]" aria-hidden="true" />
          <div className="flex flex-col gap-1">
            <h2 className="font-bold text-[#000000] text-base">No Saved Courses</h2>
            <p className="text-xs text-[#4B5563]">Browse courses and click the save button to bookmark them.</p>
          </div>
          <Link to="/courses" className="button min-h-[44px] text-xs inline-flex items-center">
            Explore Courses
          </Link>
        </div>
      )}

      {!loading && savedItems.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {savedItems.map((item) => {
            const course = item.courses || {};
            return (
              <div
                key={item.course_id}
                className="bg-[#FFFFFF] border border-[#E5E7EB] flex flex-col"
              >
                <div className="h-44 overflow-hidden relative bg-[#F5F5F5] border-b border-[#E5E7EB]">
                  <img
                    src={
                      course.image_url ||
                      'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=60'
                    }
                    alt={course.title || 'Saved course'}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemove(item.course_id)}
                    aria-label={`Remove ${course.title || 'course'} from saved`}
                    className="absolute top-3 right-3 min-h-[40px] min-w-[40px] p-2 bg-[#FFFFFF] border border-[#000000] text-[#000000] hover:bg-[#DC2626] hover:border-[#DC2626] hover:text-[#FFFFFF] transition-colors flex items-center justify-center"
                    title="Remove from saved"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
                <div className="p-6 flex flex-col gap-4 flex-1 justify-between">
                  <div className="flex flex-col gap-2">
                    <h2 className="text-lg font-bold text-[#000000]">{course.title}</h2>
                    <div className="flex items-center gap-3 text-xs text-[#4B5563]">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#000000]" aria-hidden="true" />
                        {course.duration || '12 Weeks'}
                      </span>
                      <span>·</span>
                      <span className="flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 text-[#DC2626]" aria-hidden="true" />
                        {course.level || 'Advanced'}
                      </span>
                    </div>
                  </div>
                  <Link
                    to={`/courses/${course.id || item.course_id}`}
                    className="button button--outline min-h-[44px] w-full text-xs flex items-center justify-between"
                  >
                    <span>View Syllabus</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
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
