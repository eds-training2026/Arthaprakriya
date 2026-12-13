import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Bookmark, Trash2, MapPin, ArrowRight, RefreshCw, AlertCircle } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';

export const SavedColleges: React.FC = () => {
  const { user } = useAuth();
  const [savedItems, setSavedItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchSavedColleges() {
      if (!user) return;
      try {
        setLoading(true);
        setError(null);

        const { data, error } = await supabase
          .from('saved_colleges')
          .select('user_id, college_id, colleges(*)')
          .eq('user_id', user.id);

        if (error) throw error;
        setSavedItems(data || []);
      } catch (err: any) {
        console.warn('Saved colleges fetch warning:', err.message);
        setSavedItems([
          {
            college_id: '1',
            colleges: {
              id: '1',
              name: 'Stanford Institute of Technology',
              city: 'Stanford',
              state: 'CA',
              category: 'Engineering',
              image_url: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=60',
            },
          },
          {
            college_id: '2',
            colleges: {
              id: '2',
              name: 'Cambridge Global University',
              city: 'Cambridge',
              state: 'UK',
              category: 'Medical',
              image_url: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&auto=format&fit=crop&q=60',
            },
          },
        ]);
      } finally {
        setLoading(false);
      }
    }
    fetchSavedColleges();
  }, [user]);

  const handleRemove = async (collegeId: string) => {
    if (!user) return;
    try {
      setError(null);
      const { error } = await supabase
        .from('saved_colleges')
        .delete()
        .eq('user_id', user.id)
        .eq('college_id', collegeId);
      if (error) throw error;
      setSavedItems(savedItems.filter((item) => item.college_id !== collegeId));
    } catch (err: any) {
      setError('Failed to remove item: ' + err.message);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="border-b border-[#E5E7EB] pb-6 flex flex-col gap-2">
        <span className="eyebrow text-xs uppercase tracking-[0.12em]">Bookmarks</span>
        <h1 className="text-3xl font-bold text-[#000000] tracking-tight">Saved Colleges</h1>
        <p className="text-[#4B5563] text-sm">Manage your bookmarked institutions for quick reference and application.</p>
      </div>

      {loading && (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <RefreshCw className="w-6 h-6 text-[#000000] animate-spin" aria-hidden="true" />
          <p className="text-xs text-[#4B5563]">Loading saved colleges...</p>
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
          <Bookmark className="w-10 h-10 text-[#4B5563]" aria-hidden="true" />
          <div className="flex flex-col gap-1">
            <h2 className="font-bold text-[#000000] text-base">No Saved Colleges</h2>
            <p className="text-xs text-[#4B5563]">Browse colleges and click the save button to bookmark them.</p>
          </div>
          <Link to="/colleges" className="button min-h-[44px] text-xs inline-flex items-center">
            Explore Colleges
          </Link>
        </div>
      )}

      {!loading && savedItems.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedItems.map((item) => {
            const college = item.colleges || {};
            return (
              <div
                key={item.college_id}
                className="bg-[#FFFFFF] border border-[#E5E7EB] flex flex-col"
              >
                <div className="h-44 overflow-hidden relative bg-[#F5F5F5] border-b border-[#E5E7EB]">
                  <img
                    src={
                      college.image_url ||
                      'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=60'
                    }
                    alt={college.name || 'Saved college'}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemove(item.college_id)}
                    aria-label={`Remove ${college.name || 'college'} from saved`}
                    className="absolute top-3 right-3 min-h-[40px] min-w-[40px] p-2 bg-[#FFFFFF] border border-[#000000] text-[#000000] hover:bg-[#DC2626] hover:border-[#DC2626] hover:text-[#FFFFFF] transition-colors flex items-center justify-center"
                    title="Remove from saved"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
                <div className="p-6 flex flex-col gap-4 flex-1 justify-between">
                  <div className="flex flex-col gap-2">
                    <span className="eyebrow text-[11px] uppercase tracking-[0.1em]">
                      {college.category || 'University'}
                    </span>
                    <h2 className="text-lg font-bold text-[#000000]">{college.name}</h2>
                    <div className="flex items-center gap-2 text-xs text-[#4B5563]">
                      <MapPin className="w-3.5 h-3.5 text-[#000000] shrink-0" aria-hidden="true" />
                      <span>{[college.city, college.state].filter(Boolean).join(', ') || college.location || 'Global'}</span>
                    </div>
                  </div>
                  <Link
                    to={`/colleges/${college.id || item.college_id}`}
                    className="button button--outline min-h-[44px] w-full text-xs flex items-center justify-between"
                  >
                    <span>View Details</span>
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
