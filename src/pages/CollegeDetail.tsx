import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Heart } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../context/AuthContext';
import heroCampusBackdrop from '../assets/images/hero_campus_backdrop_1797106617843.jpg';

export const CollegeDetail: React.FC = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [college, setCollege] = useState<any>(null);
  const [images, setImages] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [savingMessage, setSavingMessage] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCollegeDetail() {
      try {
        setLoading(true);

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
            description: 'Stanford Institute of Technology is a world leader in scientific research, computational engineering, and technological innovation.',
          });
        } else {
          setCollege(collegeRes.data);
        }

        if (imagesRes.data && imagesRes.data.length > 0) {
          setImages(imagesRes.data);
        } else {
          setImages([]);
        }

        if (user && id) {
          const { data: savedData } = await supabase
            .from('saved_colleges')
            .select('college_id')
            .eq('user_id', user.id)
            .eq('college_id', id)
            .maybeSingle();
          if (savedData) setIsSaved(true);
        }
      } catch {
        setCollege({
          id: id || '1',
          name: 'Stanford Institute of Technology',
          location: 'California, USA',
          category: 'Engineering',
          description: 'Stanford Institute of Technology is a world leader in scientific research, computational engineering, and technological innovation.',
        });
      } finally {
        setLoading(false);
      }
    }

    if (id) fetchCollegeDetail();
  }, [id, user]);

  const handleToggleSave = async () => {
    if (!user) {
      setSavingMessage('Please log in to save colleges to your dashboard.');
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
        setSavingMessage('Saved to your dashboard.');
      }
      setTimeout(() => setSavingMessage(null), 3000);
    } catch (err: any) {
      setSavingMessage('Error updating saved colleges: ' + err.message);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-24 text-center text-sm text-[#4B5563]">
        Loading college profile...
      </div>
    );
  }

  const headerImage =
    college?.image_url ||
    college?.image ||
    images[0]?.image_url ||
    images[0]?.url ||
    heroCampusBackdrop;

  return (
    <div className="bg-white text-black">
      <section className="relative overflow-hidden bg-[#111111]">
        <img
          src={headerImage}
          alt={college?.name || 'College campus'}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/70 to-black/55"
        />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-8 pt-8 pb-14 sm:pb-16 flex flex-col gap-6">
          <div>
            <Link
              to="/colleges"
              className="inline-flex items-center gap-2 text-xs font-medium text-neutral-200 hover:text-[#DC2626] transition-colors min-h-[40px]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Colleges</span>
            </Link>
          </div>

          <div className="grid grid-cols-12 gap-8 items-end">
            <div className="col-span-12 md:col-span-8 flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-200">
                <span className="w-5 h-[2px] bg-[#DC2626] shrink-0" aria-hidden="true" />
                <span className="text-white font-semibold uppercase tracking-wider">
                  {college?.category || 'University'}
                </span>
                <span aria-hidden="true">·</span>
                <span>{[college?.city, college?.state].filter(Boolean).join(', ') || college?.location || 'Global'}</span>
                {college?.official_website && (
                  <>
                    <span aria-hidden="true">·</span>
                    <a
                      href={college.official_website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-white underline underline-offset-4 hover:text-[#DC2626] transition-colors"
                    >
                      Official Website
                    </a>
                  </>
                )}
              </div>
              <h1 className="text-white">{college?.name}</h1>
            </div>

            <div className="col-span-12 md:col-span-4 flex flex-wrap md:justify-end gap-3">
              <button
                type="button"
                onClick={handleToggleSave}
                aria-label={isSaved ? 'Remove college from saved' : 'Save college'}
                className={`min-h-[44px] px-5 py-2.5 text-xs font-medium inline-flex items-center justify-center gap-2 border transition-colors ${
                  isSaved
                    ? 'bg-[#DC2626] border-[#DC2626] text-white hover:bg-white hover:text-black hover:border-white'
                    : 'bg-black/40 border-white text-white hover:bg-[#DC2626] hover:border-[#DC2626]'
                }`}
              >
                <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
                <span>{isSaved ? 'Saved' : 'Save'}</span>
              </button>
              <Link
                to={`/contact?collegeId=${encodeURIComponent(college?.id || id || '')}`}
                className="min-h-[44px] px-5 py-2.5 text-xs font-medium inline-flex items-center justify-center bg-[#DC2626] border border-[#DC2626] text-white hover:bg-white hover:text-black hover:border-white transition-colors"
              >
                Apply for Admission
              </Link>
            </div>
          </div>
        </div>
      </section>

      {savingMessage && (
        <div className="max-w-6xl mx-auto px-4 sm:px-8 pt-6">
          <div className="p-3.5 bg-[#F5F5F5] border border-black text-xs text-black font-medium">
            {savingMessage}
          </div>
        </div>
      )}

      <section className="swiss-grid">
        <div className="main flex flex-col gap-6">
          <div>
            <h2 className="text-xl font-bold text-black mb-3">About the Institution</h2>
            <p className="text-sm text-[#4B5563] leading-relaxed">
              {college?.description || 'World-class academic institution offering cutting-edge degrees and research opportunities.'}
            </p>
          </div>

          {college?.admission_process && (
            <div className="pt-6 border-t border-[#E5E7EB]">
              <h3 className="text-base font-bold text-black mb-2">Admission Process</h3>
              <p className="text-sm text-[#4B5563] leading-relaxed">{college.admission_process}</p>
            </div>
          )}

          {images.length > 0 && (
            <div className="pt-6 border-t border-[#E5E7EB] flex flex-col gap-4">
              <h3 className="text-base font-bold text-black">Campus Gallery ({images.length})</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {images.map((img, idx) => (
                  <div key={img.id || idx} className="border border-[#E5E7EB] bg-[#F5F5F5]">
                    <img
                      src={img.image_url || img.url}
                      alt={img.caption || 'Campus view'}
                      referrerPolicy="no-referrer"
                      className="w-full h-40 object-cover"
                    />
                    {img.caption && (
                      <div className="p-2.5 text-xs text-[#4B5563] border-t border-[#E5E7EB]">
                        {img.caption}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <aside className="aside bg-[#F5F5F5] border border-[#E5E7EB] p-6 flex flex-col gap-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-black border-b border-[#E5E7EB] pb-3">
            Key Highlights
          </h3>
          <ul className="space-y-3 text-sm text-[#4B5563]">
            {college?.eligibility && (
              <li>
                <strong className="text-black block text-xs uppercase tracking-wider">Eligibility</strong>
                <span>{college.eligibility}</span>
              </li>
            )}
            {college?.fees_info && (
              <li>
                <strong className="text-black block text-xs uppercase tracking-wider">Fees</strong>
                <span>{college.fees_info}</span>
              </li>
            )}
            <li>Placement & career guidance</li>
            <li>Accredited academic programs</li>
          </ul>
        </aside>
      </section>
    </div>
  );
};
