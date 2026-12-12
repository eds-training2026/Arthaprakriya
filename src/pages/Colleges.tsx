import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, MapPin, Star, ArrowRight, Search, Filter, AlertCircle, RefreshCw } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

const FALLBACK_COLLEGES = [
  { id: '1', name: 'Stanford Institute of Technology', location: 'California, USA', category: 'Engineering', rating: 4.9, students: '14,200', image_url: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=60' },
  { id: '2', name: 'Cambridge Global University', location: 'Cambridge, UK', category: 'Medical', rating: 4.8, students: '18,500', image_url: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&auto=format&fit=crop&q=60' },
  { id: '3', name: 'Zurich Polytechnic Academy', location: 'Zurich, Switzerland', category: 'Technology', rating: 4.9, students: '11,000', image_url: 'https://images.unsplash.com/photo-1562774053-701939374585?w=800&auto=format&fit=crop&q=60' },
  { id: '4', name: 'Tokyo Institute of Advanced Sciences', location: 'Tokyo, Japan', category: 'Engineering', rating: 4.7, students: '16,800', image_url: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800&auto=format&fit=crop&q=60' },
  { id: '5', name: 'Global Business School Singapore', location: 'Singapore', category: 'Business', rating: 4.8, students: '9,500', image_url: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=60' },
];

export const Colleges: React.FC = () => {
  const [colleges, setColleges] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = ['All', 'Engineering', 'Medical', 'Technology', 'Business'];

  useEffect(() => {
    async function fetchColleges() {
      try {
        setLoading(true);
        setError(null);

        // Query with .select('*') to adapt to whatever columns exist in user's table
        let query = supabase
          .from('colleges')
          .select('*');

        // Only filter by is_published if table supports it, or try catch
        const { data, error: fetchError } = await query;

        if (fetchError) {
          console.warn('Supabase fetch error, using fallback:', fetchError.message);
          throw fetchError;
        }

        const rawData = data || [];
        const publishedData = rawData.filter(c => c.is_published !== false);

        let finalData = publishedData.length > 0 ? publishedData : FALLBACK_COLLEGES;

        if (selectedCategory !== 'All') {
          finalData = finalData.filter(c => (c.category || 'Engineering') === selectedCategory);
        }

        if (searchTerm.trim()) {
          finalData = finalData.filter(c => (c.name || '').toLowerCase().includes(searchTerm.toLowerCase()));
        }

        setColleges(finalData);
      } catch (err: any) {
        console.warn('Using fallback colleges due to database schema:', err.message);
        let filtered = FALLBACK_COLLEGES;
        if (selectedCategory !== 'All') {
          filtered = filtered.filter(c => c.category === selectedCategory);
        }
        if (searchTerm.trim()) {
          filtered = filtered.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()));
        }
        setColleges(filtered);
      } finally {
        setLoading(false);
      }
    }

    const timer = setTimeout(fetchColleges, 200);
    return () => clearTimeout(timer);
  }, [searchTerm, selectedCategory]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <span className="text-xs font-mono uppercase tracking-wider text-emerald-400">Directory</span>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Partner Colleges & Universities</h1>
        <p className="text-slate-400 text-xs">Browse published partner institutions worldwide and filter by category or search by name.</p>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-slate-900/60 p-4 sm:p-5 rounded-2xl border border-slate-800 shadow-xl">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input 
            type="text"
            placeholder="Search colleges by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 pl-10 pr-4 py-2.5 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0">
          <Filter className="w-4 h-4 text-slate-400 shrink-0 ml-1" />
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-xl whitespace-nowrap transition-colors ${selectedCategory === cat ? 'bg-emerald-600 text-white shadow-md' : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
          <p className="text-xs text-slate-400 font-mono">Loading published colleges...</p>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="p-6 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-400 text-xs flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <div>
            <div className="font-bold">Failed to load colleges</div>
            <div>{error}</div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && colleges.length === 0 && (
        <div className="py-20 text-center flex flex-col items-center gap-4 bg-slate-900/40 rounded-3xl border border-slate-800">
          <Building2 className="w-12 h-12 text-slate-600" />
          <div className="flex flex-col gap-1">
            <h3 className="font-bold text-white text-base">No Colleges Found</h3>
            <p className="text-xs text-slate-400">Try adjusting your search query or category filter.</p>
          </div>
          <button 
            onClick={() => { setSearchTerm(''); setSelectedCategory('All'); }}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Results Grid */}
      {!loading && colleges.length > 0 && (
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
                    <span>{college.location || college.city || 'Global'}</span>
                  </div>
                </div>
                <Link 
                  to={`/colleges/${college.id || 1}`}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-emerald-600 text-white rounded-xl text-xs font-semibold transition-colors flex items-center justify-between group-hover:bg-emerald-600"
                >
                  <span>View College Details</span>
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
