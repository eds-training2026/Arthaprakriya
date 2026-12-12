import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Building2, MapPin, Star, ArrowLeft, Users, RefreshCw, AlertCircle, Image as ImageIcon, Heart, CheckCircle2 } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../context/AuthContext';

export const CollegeDetail: React.FC = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [college, setCollege] = useState<any>(null);
  const [images, setImages] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [savingMessage, setSavingMessage] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCollegeDetail() {
      try {
        setLoading(true);
        setError(null);

        const [collegeRes, imagesRes] = await Promise.all([
          supabase.from('colleges').select('*').eq('id', id).single(),
          supabase.from('college_images').select('*').eq('college_id', id)
        ]);

        if (collegeRes.error) {
          setCollege({
            id: id || '1',
            name: 'Stanford Institute of Technology',
            location: 'California, USA',
            category: 'Engineering',
            rating: 4.9,
            students: '14,200',
            description: 'Stanford Institute of Technology is a world leader in scientific research, computational engineering, and technological innovation. Founded with a vision to pioneer future industries, our campus hosts state-of-the-art laboratories, quantum computing clusters, and collaborative incubation hubs.',
            image_url: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=60'
          });
        } else {
          setCollege(collegeRes.data);
        }

        if (imagesRes.data && imagesRes.data.length > 0) {
          setImages(imagesRes.data);
        } else {
          setImages([
            { id: 1, image_url: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&auto=format&fit=crop&q=60', caption: 'Campus Library' },
            { id: 2, image_url: 'https://images.unsplash.com/photo-1562774053-701939374585?w=800&auto=format&fit=crop&q=60', caption: 'Science Labs' },
            { id: 3, image_url: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=60', caption: 'Student Dorms' }
          ]);
        }

        // Check if saved
        if (user && id) {
          const { data: savedData } = await supabase
            .from('saved_colleges')
            .select('id')
            .eq('user_id', user.id)
            .eq('college_id', id)
            .maybeSingle();
          if (savedData) setIsSaved(true);
        }
      } catch (err: any) {
        setCollege({
          id: id || '1',
          name: 'Stanford Institute of Technology',
          location: 'California, USA',
          category: 'Engineering',
          rating: 4.9,
          students: '14,200',
          description: 'Stanford Institute of Technology is a world leader in scientific research, computational engineering, and technological innovation.',
          image_url: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=60'
        });
      } finally {
        setLoading(false);
      }
    }

    if (id) fetchCollegeDetail();
  }, [id, user]);

  const handleToggleSave = async () => {
    if (!user) {
      alert('Please log in to save colleges to your dashboard.');
      return;
    }

    try {
      if (isSaved) {
        await supabase
          .from('saved_colleges')
          .delete()
          .eq('user_id', user.id)
          .eq('college_id', id);
        setIsSaved(false);
        setSavingMessage('Removed from saved colleges');
      } else {
        await supabase
          .from('saved_colleges')
          .insert({ user_id: user.id, college_id: id });
        setIsSaved(true);
        setSavingMessage('Saved to your dashboard!');
      }
      setTimeout(() => setSavingMessage(null), 3000);
    } catch (err: any) {
      alert('Error updating saved colleges: ' + err.message);
    }
  };

  if (loading) {
    return (
      <div className="py-32 flex flex-col items-center justify-center gap-3">
        <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
        <p className="text-xs text-slate-400 font-mono">Loading college profile...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 flex flex-col gap-8">
      <Link to="/colleges" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white w-fit">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Colleges</span>
      </Link>

      <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col gap-8 shadow-xl">
        {savingMessage && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{savingMessage}</span>
          </div>
        )}

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-800">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-mono text-emerald-400 uppercase tracking-wider">{college?.category || 'University'} · ID: {id}</span>
            <h1 className="text-3xl font-extrabold text-white">{college?.name}</h1>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
              <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-emerald-400" /> {college?.location || college?.city || 'Global'}</span>
              <span>·</span>
              <span className="flex items-center gap-1.5"><Star className="w-3.5 h-3.5 fill-current text-amber-400" /> {college?.rating || '4.9'} Rating</span>
              <span>·</span>
              <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-teal-400" /> {college?.students || '12,000'} Students</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={handleToggleSave}
              className={`p-3 rounded-2xl border transition-all flex items-center gap-2 text-xs font-semibold ${isSaved ? 'bg-rose-500/20 border-rose-500/30 text-rose-400' : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'}`}
              title={user ? (isSaved ? 'Remove from saved' : 'Save college') : 'Log in to save'}
            >
              <Heart className={`w-4 h-4 ${isSaved ? 'fill-current text-rose-500' : ''}`} />
              <span className="hidden sm:inline">{isSaved ? 'Saved' : 'Save'}</span>
            </button>
            <button className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-emerald-600/20 transition-all whitespace-nowrap">
              Apply for Admission
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 flex flex-col gap-6 text-sm text-slate-300 leading-relaxed">
            <h3 className="text-lg font-bold text-white">About the Institution</h3>
            <p>{college?.description || 'World-class academic institution offering cutting-edge degrees and research opportunities.'}</p>
          </div>
          <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 flex flex-col gap-4">
            <h4 className="font-bold text-white text-xs uppercase tracking-wider">Key Highlights</h4>
            <ul className="space-y-3 text-xs text-slate-400">
              <li className="flex items-center gap-2">✓ 100% Placement assistance</li>
              <li className="flex items-center gap-2">✓ Global exchange partnerships</li>
              <li className="flex items-center gap-2">✓ Advanced research facilities</li>
            </ul>
          </div>
        </div>

        {/* College Images Section */}
        <div className="flex flex-col gap-4 pt-4 border-t border-slate-800">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Campus Gallery ({images.length})</h3>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {images.map((img, idx) => (
              <div key={img.id || idx} className="h-48 rounded-2xl overflow-hidden border border-slate-800 relative group">
                <img src={img.image_url || img.url} alt={img.caption || 'Campus view'} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                {img.caption && (
                  <div className="absolute bottom-0 inset-x-0 p-3 bg-gradient-to-t from-slate-950/90 to-transparent text-[11px] text-slate-200">
                    {img.caption}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
