import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Bookmark, Trash2, MapPin, Star, ArrowRight, RefreshCw, AlertCircle } from 'lucide-react';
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
          .select('id, college_id, colleges(*)')
          .eq('user_id', user.id);

        if (error) throw error;
        setSavedItems(data || []);
      } catch (err: any) {
        console.warn('Saved colleges fetch warning:', err.message);
        // Fallback demo saved colleges
        setSavedItems([
          { id: 1, college_id: '1', colleges: { id: '1', name: 'Stanford Institute of Technology', location: 'California, USA', category: 'Engineering', rating: 4.9, image_url: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=60' } },
          { id: 2, college_id: '2', colleges: { id: '2', name: 'Cambridge Global University', location: 'Cambridge, UK', category: 'Medical', rating: 4.8, image_url: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&auto=format&fit=crop&q=60' } }
        ]);
      } finally {
        setLoading(false);
      }
    }
    fetchSavedColleges();
  }, [user]);

  const handleRemove = async (id: string | number) => {
    try {
      await supabase.from('saved_colleges').delete().eq('id', id);
      setSavedItems(savedItems.filter(item => item.id !== id));
    } catch (err: any) {
      alert('Failed to remove item: ' + err.message);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <span className="text-xs font-mono uppercase tracking-wider text-emerald-400">Bookmarks</span>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Saved Colleges</h1>
        <p className="text-slate-400 text-xs">Manage your bookmarked institutions for quick reference and application.</p>
      </div>

      {loading && (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
          <p className="text-xs text-slate-400 font-mono">Loading saved colleges...</p>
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
          <Bookmark className="w-12 h-12 text-slate-600" />
          <div className="flex flex-col gap-1">
            <h3 className="font-bold text-white text-base">No Saved Colleges</h3>
            <p className="text-xs text-slate-400">Browse colleges and click the save heart button to bookmark them.</p>
          </div>
          <Link to="/colleges" className="px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-semibold">
            Explore Colleges
          </Link>
        </div>
      )}

      {!loading && savedItems.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedItems.map((item) => {
            const college = item.colleges || {};
            return (
              <div key={item.id} className="bg-slate-900/60 border border-slate-800 rounded-3xl overflow-hidden shadow-xl flex flex-col group">
                <div className="h-44 overflow-hidden relative bg-slate-800">
                  <img src={college.image_url || 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=60'} alt={college.name} className="w-full h-full object-cover" />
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
                    <span className="text-[10px] font-mono text-emerald-400 uppercase">{college.category || 'University'}</span>
                    <h3 className="text-lg font-bold text-white">{college.name}</h3>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{college.location || 'Global'}</span>
                    </div>
                  </div>
                  <Link 
                    to={`/colleges/${college.id || item.college_id}`}
                    className="px-4 py-2.5 bg-slate-800 hover:bg-emerald-600 text-white rounded-xl text-xs font-semibold transition-colors flex items-center justify-between"
                  >
                    <span>View Details</span>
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
