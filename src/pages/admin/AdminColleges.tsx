import React, { useEffect, useState } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Check,
  RefreshCw,
  AlertCircle,
  Image as ImageIcon,
  Upload,
  X,
  BookOpen,
  HelpCircle,
} from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { uploadFileToSupabase } from '../../utils/storageUpload';

const EMPTY_COLLEGE_FORM = {
  name: '',
  slug: '',
  category: 'Engineering',
  college_type: 'Private',
  city: '',
  state: '',
  established_year: '',
  rank_position: '',
  approvals: '',
  naac_grade: '',
  alumni_count: '',
  key_programs: '',
  highest_package: '',
  average_package: '',
  median_package: '',
  placement_year: '',
  description: '',
  image_url: '',
  eligibility: '',
  admission_process: '',
  fees_info: '',
  official_website: '',
  is_featured: false,
  is_published: true,
};

export const AdminColleges: React.FC = () => {
  const [colleges, setColleges] = useState<any[]>([]);
  const [programsCatalog, setProgramsCatalog] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ ...EMPTY_COLLEGE_FORM });

  // Gallery Modal
  const [isImagesModalOpen, setIsImagesModalOpen] = useState(false);
  const [selectedCollegeId, setSelectedCollegeId] = useState<string | null>(null);
  const [extraImages, setExtraImages] = useState<any[]>([]);

  // College Programs Modal
  const [isProgramsModalOpen, setIsProgramsModalOpen] = useState(false);
  const [collegePrograms, setCollegePrograms] = useState<any[]>([]);
  const [confirmDeleteProgKey, setConfirmDeleteProgKey] = useState<string | null>(null);
  const [progForm, setProgForm] = useState({
    program_id: '',
    duration: '',
    total_fees: '',
    yearly_fees: '',
    total_seats: '',
    average_package: '',
    accepted_exams: '',
  });

  // College FAQs Modal
  const [isFaqsModalOpen, setIsFaqsModalOpen] = useState(false);
  const [collegeFaqs, setCollegeFaqs] = useState<any[]>([]);
  const [confirmDeleteFaqId, setConfirmDeleteFaqId] = useState<string | null>(null);
  const [faqForm, setFaqForm] = useState({ question: '', answer: '', sort_order: '0' });

  useEffect(() => {
    fetchColleges();
    fetchProgramsCatalog();
  }, []);

  async function fetchColleges() {
    try {
      setLoading(true);
      setError(null);
      const { data, error } = await supabase.from('colleges').select('*').order('name');
      if (error) throw error;
      setColleges(data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch colleges');
      setColleges([]);
    } finally {
      setLoading(false);
    }
  }

  async function fetchProgramsCatalog() {
    try {
      const { data } = await supabase.from('programs').select('*').order('sort_order', { ascending: true });
      if (data) setProgramsCatalog(data);
    } catch {
      // ignore if programs table not yet created
    }
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      setError(null);
      const publicUrl = await uploadFileToSupabase(file, 'college-images');
      setFormData((prev) => ({ ...prev, image_url: publicUrl }));
      setSuccessMsg('Image uploaded successfully!');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({ ...EMPTY_COLLEGE_FORM });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (college: any) => {
    setEditingId(college.id);
    setFormData({
      name: college.name || '',
      slug: college.slug || '',
      category: college.category || 'Engineering',
      college_type: college.college_type || 'Private',
      city: college.city || '',
      state: college.state || '',
      established_year: college.established_year != null ? String(college.established_year) : '',
      rank_position: college.rank_position != null ? String(college.rank_position) : '',
      approvals: college.approvals || '',
      naac_grade: college.naac_grade || '',
      alumni_count: college.alumni_count != null ? String(college.alumni_count) : '',
      key_programs: college.key_programs || '',
      highest_package: college.highest_package != null ? String(college.highest_package) : '',
      average_package: college.average_package != null ? String(college.average_package) : '',
      median_package: college.median_package != null ? String(college.median_package) : '',
      placement_year: college.placement_year || '',
      description: college.description || '',
      image_url: college.image_url || college.image || '',
      eligibility: college.eligibility || '',
      admission_process: college.admission_process || '',
      fees_info: college.fees_info || '',
      official_website: college.official_website || '',
      is_featured: Boolean(college.is_featured),
      is_published: college.is_published ?? true,
    });
    setIsModalOpen(true);
  };

  const toNullableInt = (val: string) => {
    const t = val.trim();
    if (!t) return null;
    const n = parseInt(t, 10);
    return Number.isNaN(n) ? null : n;
  };

  const toNullableNum = (val: string) => {
    const t = val.trim();
    if (!t) return null;
    const n = parseFloat(t);
    return Number.isNaN(n) ? null : n;
  };

  const handleSaveCollege = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('College name is required');
      return;
    }

    const estYear = toNullableInt(formData.established_year);
    if (estYear !== null && (estYear < 1800 || estYear > 2100)) {
      setError('Established year must be between 1800 and 2100.');
      return;
    }

    const rankPos = toNullableInt(formData.rank_position);
    if (rankPos !== null && rankPos <= 0) {
      setError('Rank position must be greater than 0.');
      return;
    }

    try {
      setError(null);
      const autoSlug =
        formData.slug.trim() ||
        formData.name
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');

      const payload: Record<string, any> = {
        name: formData.name.trim(),
        slug: autoSlug || null,
        category: formData.category.trim() || 'Engineering',
        college_type: formData.college_type || null,
        city: formData.city.trim() || null,
        state: formData.state.trim() || null,
        established_year: estYear,
        rank_position: rankPos,
        approvals: formData.approvals.trim() || null,
        naac_grade: formData.naac_grade.trim() || null,
        alumni_count: toNullableInt(formData.alumni_count),
        key_programs: formData.key_programs.trim() || null,
        highest_package: toNullableNum(formData.highest_package),
        average_package: toNullableNum(formData.average_package),
        median_package: toNullableNum(formData.median_package),
        placement_year: formData.placement_year.trim() || null,
        description: formData.description.trim() || null,
        image_url: formData.image_url.trim() || null,
        eligibility: formData.eligibility.trim() || null,
        admission_process: formData.admission_process.trim() || null,
        fees_info: formData.fees_info.trim() || null,
        official_website: formData.official_website.trim() || null,
        is_featured: formData.is_featured,
        is_published: formData.is_published,
      };

      if (editingId) {
        const { error } = await supabase
          .from('colleges')
          .update({ ...payload, updated_at: new Date().toISOString() })
          .eq('id', editingId);
        if (error) throw error;
        setSuccessMsg('College updated successfully!');
      } else {
        const { error } = await supabase.from('colleges').insert([payload]);
        if (error) throw error;
        setSuccessMsg('College added successfully!');
      }
      setIsModalOpen(false);
      fetchColleges();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to save college');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      setError(null);
      const { error } = await supabase.from('colleges').delete().eq('id', id);
      if (error) throw error;
      setConfirmDeleteId(null);
      setSuccessMsg('College deleted successfully');
      fetchColleges();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to delete college');
    }
  };

  const handleTogglePublish = async (id: string, currentStatus: boolean) => {
    try {
      setError(null);
      const { error } = await supabase.from('colleges').update({ is_published: !currentStatus }).eq('id', id);
      if (error) throw error;
      setColleges(colleges.map((c) => (c.id === id ? { ...c, is_published: !currentStatus } : c)));
    } catch (err: any) {
      setError('Failed to update status: ' + err.message);
    }
  };

  // Gallery Images handlers
  const handleOpenImages = async (collegeId: string) => {
    setSelectedCollegeId(collegeId);
    setIsImagesModalOpen(true);
    try {
      const { data } = await supabase.from('college_images').select('*').eq('college_id', collegeId);
      setExtraImages(data || []);
    } catch {
      setExtraImages([]);
    }
  };

  const handleAddGalleryImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedCollegeId) return;
    try {
      setUploading(true);
      setError(null);
      const publicUrl = await uploadFileToSupabase(file, 'college-images');
      const { data, error } = await supabase
        .from('college_images')
        .insert([{ college_id: selectedCollegeId, image_url: publicUrl, caption: file.name }])
        .select('*')
        .single();
      if (error) throw error;
      if (data) setExtraImages([...extraImages, data]);
      setSuccessMsg('Gallery image uploaded!');
      setTimeout(() => setSuccessMsg(null), 2000);
    } catch (err: any) {
      setError('Failed to upload image: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteImage = async (imgId: string) => {
    try {
      setError(null);
      const { error } = await supabase.from('college_images').delete().eq('id', imgId);
      if (error) throw error;
      setExtraImages(extraImages.filter((img) => img.id !== imgId));
    } catch (err: any) {
      setError('Failed to delete image: ' + err.message);
    }
  };

  // College Programs handlers
  const handleOpenPrograms = async (collegeId: string) => {
    setSelectedCollegeId(collegeId);
    setConfirmDeleteProgKey(null);
    setProgForm({
      program_id: programsCatalog[0]?.id || '',
      duration: '',
      total_fees: '',
      yearly_fees: '',
      total_seats: '',
      average_package: '',
      accepted_exams: '',
    });
    setIsProgramsModalOpen(true);
    try {
      const { data } = await supabase
        .from('college_programs')
        .select('college_id, program_id, duration, total_fees, yearly_fees, total_seats, average_package, accepted_exams, programs(*)')
        .eq('college_id', collegeId);
      setCollegePrograms(data || []);
    } catch {
      setCollegePrograms([]);
    }
  };

  const handleEditCollegeProgram = (cp: any) => {
    setProgForm({
      program_id: String(cp.program_id || ''),
      duration: cp.duration || '',
      total_fees: cp.total_fees != null ? String(cp.total_fees) : '',
      yearly_fees: cp.yearly_fees != null ? String(cp.yearly_fees) : '',
      total_seats: cp.total_seats != null ? String(cp.total_seats) : '',
      average_package: cp.average_package != null ? String(cp.average_package) : '',
      accepted_exams: cp.accepted_exams || '',
    });
  };

  const handleAddCollegeProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCollegeId || !progForm.program_id) {
      setError('Please select a degree program first (create programs under Admin -> Degree Programs).');
      return;
    }
    try {
      setError(null);
      const payload = {
        college_id: selectedCollegeId,
        program_id: progForm.program_id,
        duration: progForm.duration.trim() || null,
        total_fees: toNullableNum(progForm.total_fees),
        yearly_fees: toNullableNum(progForm.yearly_fees),
        total_seats: toNullableInt(progForm.total_seats),
        average_package: toNullableNum(progForm.average_package),
        accepted_exams: progForm.accepted_exams.trim() || null,
      };
      const { error: upsertErr } = await supabase
        .from('college_programs')
        .upsert(payload, { onConflict: 'college_id,program_id' });
      if (upsertErr) throw upsertErr;

      const { data } = await supabase
        .from('college_programs')
        .select('college_id, program_id, duration, total_fees, yearly_fees, total_seats, average_package, accepted_exams, programs(*)')
        .eq('college_id', selectedCollegeId);
      setCollegePrograms(data || []);
      setProgForm((prev) => ({
        ...prev,
        duration: '',
        total_fees: '',
        yearly_fees: '',
        total_seats: '',
        average_package: '',
        accepted_exams: '',
      }));
    } catch (err: any) {
      setError('Failed to save college program: ' + err.message);
    }
  };

  const handleDeleteCollegeProgram = async (collegeId: string, programId: string) => {
    try {
      setError(null);
      const { error: delErr } = await supabase
        .from('college_programs')
        .delete()
        .eq('college_id', collegeId)
        .eq('program_id', programId);
      if (delErr) throw delErr;
      setCollegePrograms((prev) =>
        prev.filter((p) => !(p.college_id === collegeId && p.program_id === programId))
      );
      setConfirmDeleteProgKey(null);
    } catch (err: any) {
      setError('Failed to remove program: ' + err.message);
    }
  };

  // College FAQs handlers
  const handleOpenFaqs = async (collegeId: string) => {
    setSelectedCollegeId(collegeId);
    setConfirmDeleteFaqId(null);
    setFaqForm({ question: '', answer: '', sort_order: '0' });
    setIsFaqsModalOpen(true);
    try {
      const { data } = await supabase
        .from('college_faqs')
        .select('*')
        .eq('college_id', collegeId)
        .order('sort_order', { ascending: true });
      setCollegeFaqs(data || []);
    } catch {
      setCollegeFaqs([]);
    }
  };

  const handleAddFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCollegeId || !faqForm.question.trim() || !faqForm.answer.trim()) {
      setError('Question and answer are required.');
      return;
    }
    try {
      setError(null);
      const { data, error: insErr } = await supabase
        .from('college_faqs')
        .insert({
          college_id: selectedCollegeId,
          question: faqForm.question.trim(),
          answer: faqForm.answer.trim(),
          sort_order: toNullableInt(faqForm.sort_order) ?? 0,
        })
        .select('*')
        .single();
      if (insErr) throw insErr;
      if (data) setCollegeFaqs((prev) => [...prev, data]);
      setFaqForm({ question: '', answer: '', sort_order: '0' });
    } catch (err: any) {
      setError('Failed to add FAQ: ' + err.message);
    }
  };

  const handleDeleteFaq = async (faqId: string) => {
    try {
      setError(null);
      const { error } = await supabase.from('college_faqs').delete().eq('id', faqId);
      if (error) throw error;
      setCollegeFaqs(collegeFaqs.filter((f) => f.id !== faqId));
      setConfirmDeleteFaqId(null);
    } catch (err: any) {
      setError('Failed to delete FAQ: ' + err.message);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="border-b border-[#E5E7EB] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <span className="eyebrow text-xs uppercase tracking-[0.12em]">Management</span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#000000] tracking-tight mt-1 break-words">Colleges Directory</h1>
        </div>
        <button
          type="button"
          onClick={handleOpenAdd}
          className="button min-h-[44px] text-xs flex items-center justify-center gap-2 w-full sm:w-auto"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add New College</span>
        </button>
      </div>

      {successMsg && (
        <div role="status" className="p-4 bg-[#F5F5F5] border border-[#000000] text-[#000000] text-xs font-medium flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div role="alert" className="p-4 bg-[#FEF2F2] border border-[#DC2626] text-[#DC2626] text-xs font-medium flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* Colleges List / Table */}
      <div className="bg-[#FFFFFF] border border-[#E5E7EB]">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <RefreshCw className="w-6 h-6 text-[#000000] animate-spin" aria-hidden="true" />
            <p className="text-xs text-[#4B5563]">Loading colleges...</p>
          </div>
        ) : (
          <>
            {/* Mobile Stacked Cards */}
            <div className="md:hidden divide-y divide-[#E5E7EB]">
              {colleges.length === 0 ? (
                <div className="px-4 py-12 text-center text-xs text-[#4B5563]">No colleges found.</div>
              ) : (
                colleges.map((c) => (
                  <div key={c.id} className="p-4 flex flex-col gap-3 min-w-0">
                    <div className="flex flex-col gap-1 min-w-0">
                      <span className="eyebrow text-[11px] uppercase tracking-[0.08em] tabular-nums">
                        {c.category || 'Engineering'} {c.rank_position ? `· Rank #${c.rank_position}` : ''}
                      </span>
                      <h2 className="font-semibold text-sm text-[#000000] break-words">{c.name}</h2>
                      <p className="text-xs text-[#4B5563] break-words">
                        {[c.city, c.state].filter(Boolean).join(', ') || '-'}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E5E7EB]">
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(c.id, c.is_published)}
                        className={`min-h-[44px] px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] border transition-colors ${
                          c.is_published !== false
                            ? 'bg-[#000000] text-[#FFFFFF] border-[#000000]'
                            : 'bg-[#FFFFFF] text-[#4B5563] border-[#E5E7EB]'
                        }`}
                      >
                        {c.is_published !== false ? 'Published' : 'Draft'}
                      </button>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenPrograms(c.id)}
                          aria-label={`Manage programs for ${c.name}`}
                          title="Programs & Fees"
                          className="min-h-[44px] min-w-[44px] p-2 border border-[#E5E7EB] bg-white text-black hover:bg-black hover:text-white flex items-center justify-center"
                        >
                          <BookOpen className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenFaqs(c.id)}
                          aria-label={`Manage FAQs for ${c.name}`}
                          title="College FAQs"
                          className="min-h-[44px] min-w-[44px] p-2 border border-[#E5E7EB] bg-white text-black hover:bg-black hover:text-white flex items-center justify-center"
                        >
                          <HelpCircle className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenImages(c.id)}
                          aria-label={`Manage gallery images for ${c.name}`}
                          title="Gallery Images"
                          className="min-h-[44px] min-w-[44px] p-2 border border-[#E5E7EB] bg-white text-black hover:bg-black hover:text-white flex items-center justify-center"
                        >
                          <ImageIcon className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(c)}
                          aria-label={`Edit ${c.name}`}
                          title="Edit College"
                          className="min-h-[44px] min-w-[44px] p-2 border border-[#E5E7EB] bg-white text-black hover:bg-black hover:text-white flex items-center justify-center"
                        >
                          <Edit3 className="w-4 h-4" aria-hidden="true" />
                        </button>
                        {confirmDeleteId === c.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDelete(c.id)}
                              className="min-h-[44px] px-3 bg-[#DC2626] text-white text-xs font-semibold"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="min-h-[44px] px-3 border border-[#E5E7EB] bg-white text-black text-xs font-semibold"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(c.id)}
                            aria-label={`Delete ${c.name}`}
                            className="min-h-[44px] min-w-[44px] p-2 border border-[#E5E7EB] bg-white text-black hover:bg-[#DC2626] hover:text-white flex items-center justify-center"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E5E7EB] bg-[#F5F5F5] text-[#000000] uppercase tracking-[0.08em] text-[11px] font-semibold">
                    <th className="px-5 py-4">Rank</th>
                    <th className="px-5 py-4">College Name</th>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Location</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {colleges.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-[#4B5563]">No colleges found.</td>
                    </tr>
                  ) : (
                    colleges.map((c) => (
                      <tr key={c.id} className="hover:bg-[#F5F5F5] transition-colors">
                        <td className="px-5 py-4 font-bold text-[#DC2626] tabular-nums">
                          {c.rank_position ? `#${c.rank_position}` : '—'}
                        </td>
                        <td className="px-5 py-4 font-semibold text-[#000000]">{c.name}</td>
                        <td className="px-5 py-4 text-[#4B5563]">{c.category || 'Engineering'}</td>
                        <td className="px-5 py-4 text-[#4B5563]">
                          {[c.city, c.state].filter(Boolean).join(', ') || '-'}
                        </td>
                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() => handleTogglePublish(c.id, c.is_published)}
                            className={`px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] border transition-colors ${
                              c.is_published !== false
                                ? 'bg-[#000000] text-[#FFFFFF] border-[#000000]'
                                : 'bg-[#FFFFFF] text-[#4B5563] border-[#E5E7EB]'
                            }`}
                          >
                            {c.is_published !== false ? 'Published' : 'Draft'}
                          </button>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenPrograms(c.id)}
                              aria-label={`Manage programs for ${c.name}`}
                              title="Programs & Fees"
                              className="min-h-[36px] min-w-[36px] p-2 border border-[#E5E7EB] bg-white text-black hover:bg-black hover:text-white flex items-center justify-center"
                            >
                              <BookOpen className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenFaqs(c.id)}
                              aria-label={`Manage FAQs for ${c.name}`}
                              title="College FAQs"
                              className="min-h-[36px] min-w-[36px] p-2 border border-[#E5E7EB] bg-white text-black hover:bg-black hover:text-white flex items-center justify-center"
                            >
                              <HelpCircle className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenImages(c.id)}
                              aria-label={`Manage gallery images for ${c.name}`}
                              title="Gallery Images"
                              className="min-h-[36px] min-w-[36px] p-2 border border-[#E5E7EB] bg-white text-black hover:bg-black hover:text-white flex items-center justify-center"
                            >
                              <ImageIcon className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(c)}
                              aria-label={`Edit ${c.name}`}
                              title="Edit College"
                              className="min-h-[36px] min-w-[36px] p-2 border border-[#E5E7EB] bg-white text-black hover:bg-black hover:text-white flex items-center justify-center"
                            >
                              <Edit3 className="w-4 h-4" aria-hidden="true" />
                            </button>
                            {confirmDeleteId === c.id ? (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleDelete(c.id)}
                                  className="min-h-[36px] px-2.5 bg-[#DC2626] text-white text-[11px] font-semibold"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="min-h-[36px] px-2.5 border border-[#E5E7EB] bg-white text-black text-[11px] font-semibold"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(c.id)}
                                aria-label={`Delete ${c.name}`}
                                title="Delete College"
                                className="min-h-[36px] min-w-[36px] p-2 border border-[#E5E7EB] bg-white text-black hover:bg-[#DC2626] hover:text-white flex items-center justify-center"
                              >
                                <Trash2 className="w-4 h-4" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Add / Edit College Modal */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="college-modal-title"
          className="fixed inset-0 z-50 bg-black/75 flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto"
        >
          <div className="bg-[#FFFFFF] border-2 border-[#000000] max-w-3xl w-full max-h-[92dvh] overflow-y-auto p-5 sm:p-8 flex flex-col gap-5 sm:gap-6 my-auto">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
              <h2 id="college-modal-title" className="text-lg font-bold text-[#000000]">
                {editingId ? 'Edit College' : 'Add New College'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close modal"
                className="min-h-[44px] min-w-[44px] border border-[#E5E7EB] flex items-center justify-center text-[#000000] hover:bg-[#DC2626] hover:border-[#DC2626] hover:text-[#FFFFFF] transition-colors shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveCollege} className="flex flex-col gap-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">College Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000]"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">Slug (URL unique)</label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    placeholder="auto-generated-from-name"
                    className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">Stream / Category *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000]"
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Management">Management</option>
                    <option value="Medical">Medical</option>
                    <option value="Pharmacy">Pharmacy</option>
                    <option value="Technology">Technology</option>
                    <option value="Business">Business</option>
                    <option value="Arts & Science">Arts &amp; Science</option>
                    <option value="Law">Law</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">College Type</label>
                  <select
                    value={formData.college_type}
                    onChange={(e) => setFormData({ ...formData, college_type: e.target.value })}
                    className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000]"
                  >
                    <option value="Private">Private</option>
                    <option value="Government">Government</option>
                    <option value="Deemed">Deemed</option>
                    <option value="Autonomous">Autonomous</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">City</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">State</label>
                  <input
                    type="text"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000]"
                  />
                </div>
              </div>

              {/* Script 6 Metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#E5E7EB]">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">Established Year</label>
                  <input
                    type="number"
                    min={1800}
                    max={2100}
                    value={formData.established_year}
                    onChange={(e) => setFormData({ ...formData, established_year: e.target.value })}
                    placeholder="e.g., 1961"
                    className="min-h-[44px] bg-white border border-[#E5E7EB] px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-black"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">Rank Position</label>
                  <input
                    type="number"
                    min={1}
                    value={formData.rank_position}
                    onChange={(e) => setFormData({ ...formData, rank_position: e.target.value })}
                    placeholder="e.g., 1"
                    className="min-h-[44px] bg-white border border-[#E5E7EB] px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-black"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">NAAC Grade</label>
                  <input
                    type="text"
                    value={formData.naac_grade}
                    onChange={(e) => setFormData({ ...formData, naac_grade: e.target.value })}
                    placeholder="e.g., A++"
                    className="min-h-[44px] bg-white border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:border-black"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">Approvals</label>
                  <input
                    type="text"
                    value={formData.approvals}
                    onChange={(e) => setFormData({ ...formData, approvals: e.target.value })}
                    placeholder="AICTE, UGC, NBA"
                    className="min-h-[44px] bg-white border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:border-black"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">Alumni Count</label>
                  <input
                    type="number"
                    min={0}
                    value={formData.alumni_count}
                    onChange={(e) => setFormData({ ...formData, alumni_count: e.target.value })}
                    placeholder="e.g., 25000"
                    className="min-h-[44px] bg-white border border-[#E5E7EB] px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-black"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">Key Programs (comma)</label>
                  <input
                    type="text"
                    value={formData.key_programs}
                    onChange={(e) => setFormData({ ...formData, key_programs: e.target.value })}
                    placeholder="B.Tech, MBA, M.Tech"
                    className="min-h-[44px] bg-white border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:border-black"
                  />
                </div>
              </div>

              {/* Placement Packages in LPA */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2 border-t border-[#E5E7EB]">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">Highest Pkg (LPA)</label>
                  <input
                    type="number"
                    step="0.01"
                    min={0}
                    value={formData.highest_package}
                    onChange={(e) => setFormData({ ...formData, highest_package: e.target.value })}
                    placeholder="45.0"
                    className="min-h-[44px] bg-white border border-[#E5E7EB] px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-black"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">Average Pkg (LPA)</label>
                  <input
                    type="number"
                    step="0.01"
                    min={0}
                    value={formData.average_package}
                    onChange={(e) => setFormData({ ...formData, average_package: e.target.value })}
                    placeholder="12.5"
                    className="min-h-[44px] bg-white border border-[#E5E7EB] px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-black"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">Median Pkg (LPA)</label>
                  <input
                    type="number"
                    step="0.01"
                    min={0}
                    value={formData.median_package}
                    onChange={(e) => setFormData({ ...formData, median_package: e.target.value })}
                    placeholder="10.2"
                    className="min-h-[44px] bg-white border border-[#E5E7EB] px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-black"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">Placement Year</label>
                  <input
                    type="text"
                    value={formData.placement_year}
                    onChange={(e) => setFormData({ ...formData, placement_year: e.target.value })}
                    placeholder="2025-26"
                    className="min-h-[44px] bg-white border border-[#E5E7EB] px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-black"
                  />
                </div>
              </div>

              {/* Storage Upload for College Image */}
              <div className="flex flex-col gap-1.5 pt-2 border-t border-[#E5E7EB]">
                <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">
                  College Image (Bucket: college-images)
                </label>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <label className="min-h-[44px] px-4 py-2.5 bg-[#F5F5F5] hover:bg-[#000000] hover:text-[#FFFFFF] text-[#000000] text-xs font-semibold cursor-pointer flex items-center justify-center gap-2 border border-[#000000] transition-colors">
                    <Upload className="w-4 h-4" aria-hidden="true" />
                    <span>{uploading ? 'Uploading...' : 'Choose Image File'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileChange}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    value={formData.image_url}
                    onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                    placeholder="Or paste image URL"
                    className="flex-1 min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-3.5 py-2 text-xs text-[#000000] focus:outline-none focus:border-[#000000]"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">Description</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="bg-[#FFFFFF] border border-[#E5E7EB] p-3 text-sm text-[#000000] focus:outline-none focus:border-[#000000]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">Eligibility</label>
                  <input
                    type="text"
                    value={formData.eligibility}
                    onChange={(e) => setFormData({ ...formData, eligibility: e.target.value })}
                    className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000]"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">General Fees Info</label>
                  <input
                    type="text"
                    value={formData.fees_info}
                    onChange={(e) => setFormData({ ...formData, fees_info: e.target.value })}
                    className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000]"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">Admission Process</label>
                  <input
                    type="text"
                    value={formData.admission_process}
                    onChange={(e) => setFormData({ ...formData, admission_process: e.target.value })}
                    className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000]"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">Official Website</label>
                  <input
                    type="url"
                    value={formData.official_website}
                    onChange={(e) => setFormData({ ...formData, official_website: e.target.value })}
                    placeholder="https://..."
                    className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-black cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_published}
                    onChange={(e) => setFormData({ ...formData, is_published: e.target.checked })}
                    className="w-4 h-4 accent-[#000000]"
                  />
                  <span>Published on public site</span>
                </label>

                <label className="inline-flex items-center gap-2 text-xs font-medium text-black cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_featured}
                    onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                    className="w-4 h-4 accent-[#DC2626]"
                  />
                  <span>Featured institution</span>
                </label>
              </div>

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-4 border-t border-[#E5E7EB]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="button button--outline min-h-[44px] text-xs w-full sm:w-auto"
                >
                  Cancel
                </button>
                <button type="submit" className="button min-h-[44px] text-xs w-full sm:w-auto">
                  Save College
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* College Gallery Images Modal */}
      {isImagesModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="gallery-modal-title"
          className="fixed inset-0 z-50 bg-black/75 flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto"
        >
          <div className="bg-[#FFFFFF] border-2 border-[#000000] max-w-xl w-full max-h-[92dvh] overflow-y-auto p-5 sm:p-8 flex flex-col gap-5 my-auto">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
              <h2 id="gallery-modal-title" className="text-base font-bold text-[#000000]">
                Manage College Gallery Images
              </h2>
              <button
                type="button"
                onClick={() => setIsImagesModalOpen(false)}
                aria-label="Close modal"
                className="min-h-[44px] min-w-[44px] border border-[#E5E7EB] flex items-center justify-center text-[#000000] hover:bg-[#DC2626] hover:border-[#DC2626] hover:text-[#FFFFFF]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <label className="min-h-[44px] px-4 py-3 bg-[#F5F5F5] hover:bg-[#000000] hover:text-[#FFFFFF] text-[#000000] text-xs font-semibold cursor-pointer flex items-center justify-center gap-2 border border-[#000000] transition-colors">
              <Upload className="w-4 h-4" aria-hidden="true" />
              <span>{uploading ? 'Uploading Gallery Image...' : 'Upload Image File (college-images)'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAddGalleryImage}
                disabled={uploading}
                className="hidden"
              />
            </label>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {extraImages.length === 0 ? (
                <div className="text-center py-6 text-[#4B5563] text-xs border border-[#E5E7EB] bg-[#F5F5F5]">
                  No extra gallery images added yet.
                </div>
              ) : (
                extraImages.map((img) => (
                  <div key={img.id} className="flex items-center justify-between gap-2 p-3 bg-[#F5F5F5] border border-[#E5E7EB]">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <img src={img.image_url} alt={img.caption || 'Gallery item'} className="w-10 h-10 object-cover border border-[#E5E7EB] shrink-0" />
                      <span className="text-xs text-[#000000] truncate">{img.caption || img.image_url}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteImage(img.id)}
                      aria-label="Delete image"
                      className="min-h-[44px] min-w-[44px] p-1.5 border border-[#E5E7EB] bg-white text-black hover:bg-[#DC2626] hover:text-white flex items-center justify-center shrink-0"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* College Programs & Fees Modal */}
      {isProgramsModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cp-modal-title"
          className="fixed inset-0 z-50 bg-black/75 flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto"
        >
          <div className="bg-white border-2 border-black max-w-2xl w-full max-h-[92dvh] overflow-y-auto p-5 sm:p-8 flex flex-col gap-5 my-auto">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
              <h2 id="cp-modal-title" className="text-base font-bold text-black">
                Manage College Programs &amp; Fees
              </h2>
              <button
                type="button"
                onClick={() => setIsProgramsModalOpen(false)}
                aria-label="Close modal"
                className="min-h-[44px] min-w-[44px] border border-[#E5E7EB] flex items-center justify-center text-black hover:bg-[#DC2626] hover:text-white"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleAddCollegeProgram} className="bg-[#F5F5F5] border border-[#E5E7EB] p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2 flex flex-col gap-1">
                <label className="font-semibold uppercase">Degree Program *</label>
                <select
                  required
                  value={progForm.program_id}
                  onChange={(e) => setProgForm({ ...progForm, program_id: e.target.value })}
                  className="min-h-[44px] bg-white border border-[#E5E7EB] px-3 py-2 text-sm"
                >
                  <option value="">-- Select Program --</option>
                  {programsCatalog.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.category})
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                placeholder="Duration (e.g., 4 Years)"
                value={progForm.duration}
                onChange={(e) => setProgForm({ ...progForm, duration: e.target.value })}
                className="min-h-[44px] bg-white border border-[#E5E7EB] px-3 py-2 text-xs"
              />
              <input
                type="number"
                step="0.01"
                min={0}
                placeholder="Total Fees (₹)"
                value={progForm.total_fees}
                onChange={(e) => setProgForm({ ...progForm, total_fees: e.target.value })}
                className="min-h-[44px] bg-white border border-[#E5E7EB] px-3 py-2 text-xs tabular-nums"
              />
              <input
                type="number"
                step="0.01"
                min={0}
                placeholder="Yearly Fees (₹)"
                value={progForm.yearly_fees}
                onChange={(e) => setProgForm({ ...progForm, yearly_fees: e.target.value })}
                className="min-h-[44px] bg-white border border-[#E5E7EB] px-3 py-2 text-xs tabular-nums"
              />
              <input
                type="number"
                min={0}
                placeholder="Total Seats"
                value={progForm.total_seats}
                onChange={(e) => setProgForm({ ...progForm, total_seats: e.target.value })}
                className="min-h-[44px] bg-white border border-[#E5E7EB] px-3 py-2 text-xs tabular-nums"
              />
              <input
                type="number"
                step="0.01"
                min={0}
                placeholder="Average Package (LPA, optional)"
                value={progForm.average_package}
                onChange={(e) => setProgForm({ ...progForm, average_package: e.target.value })}
                className="min-h-[44px] bg-white border border-[#E5E7EB] px-3 py-2 text-xs tabular-nums"
              />
              <input
                type="text"
                placeholder="Accepted Exams (e.g., JEE Main, optional)"
                value={progForm.accepted_exams}
                onChange={(e) => setProgForm({ ...progForm, accepted_exams: e.target.value })}
                className="min-h-[44px] bg-white border border-[#E5E7EB] px-3 py-2 text-xs"
              />
              <button type="submit" className="sm:col-span-2 button min-h-[44px] text-xs">
                Save Program to College
              </button>
            </form>

            <div className="space-y-2">
              {collegePrograms.length === 0 ? (
                <div className="text-center py-6 text-xs text-[#4B5563] border border-[#E5E7EB]">
                  No programs linked to this college yet.
                </div>
              ) : (
                collegePrograms.map((cp) => {
                  const rowKey = `${cp.college_id}-${cp.program_id}`;
                  return (
                    <div key={rowKey} className="p-3 bg-white border border-[#E5E7EB] flex items-center justify-between gap-3 text-xs">
                      <div className="min-w-0">
                        <strong className="text-black block">{cp.programs?.name} ({cp.programs?.category})</strong>
                        <span className="text-[#4B5563] tabular-nums">
                          {cp.duration || 'Standard'} · Total: {cp.total_fees != null ? `₹${cp.total_fees}` : 'On request'} · Seats: {cp.total_seats ?? '—'}
                        </span>
                      </div>
                      {confirmDeleteProgKey === rowKey ? (
                        <div className="flex gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleDeleteCollegeProgram(cp.college_id, cp.program_id)}
                            className="px-2.5 py-1.5 bg-[#DC2626] text-white font-semibold"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteProgKey(null)}
                            className="px-2.5 py-1.5 border border-[#E5E7EB]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleEditCollegeProgram(cp)}
                            aria-label={`Edit ${cp.programs?.name || 'program'}`}
                            title="Edit program details"
                            className="p-2 border border-[#E5E7EB] hover:bg-black hover:text-white"
                          >
                            <Edit3 className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteProgKey(rowKey)}
                            aria-label={`Remove ${cp.programs?.name || 'program'}`}
                            className="p-2 border border-[#E5E7EB] hover:bg-[#DC2626] hover:text-white"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* College FAQs Modal */}
      {isFaqsModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="faqs-modal-title"
          className="fixed inset-0 z-50 bg-black/75 flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto"
        >
          <div className="bg-white border-2 border-black max-w-xl w-full max-h-[92dvh] overflow-y-auto p-5 sm:p-8 flex flex-col gap-5 my-auto">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
              <h2 id="faqs-modal-title" className="text-base font-bold text-black">
                Manage College FAQs
              </h2>
              <button
                type="button"
                onClick={() => setIsFaqsModalOpen(false)}
                aria-label="Close modal"
                className="min-h-[44px] min-w-[44px] border border-[#E5E7EB] flex items-center justify-center text-black hover:bg-[#DC2626] hover:text-white"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleAddFaq} className="bg-[#F5F5F5] border border-[#E5E7EB] p-4 flex flex-col gap-3 text-xs">
              <input
                type="text"
                required
                placeholder="Question *"
                value={faqForm.question}
                onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })}
                className="min-h-[44px] bg-white border border-[#E5E7EB] px-3 py-2 text-sm"
              />
              <textarea
                rows={3}
                required
                placeholder="Answer *"
                value={faqForm.answer}
                onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })}
                className="bg-white border border-[#E5E7EB] p-3 text-sm"
              />
              <input
                type="number"
                placeholder="Sort order (0)"
                value={faqForm.sort_order}
                onChange={(e) => setFaqForm({ ...faqForm, sort_order: e.target.value })}
                className="min-h-[44px] bg-white border border-[#E5E7EB] px-3 py-2 text-xs tabular-nums"
              />
              <button type="submit" className="button min-h-[44px] text-xs">
                Add FAQ
              </button>
            </form>

            <div className="space-y-2">
              {collegeFaqs.length === 0 ? (
                <div className="text-center py-6 text-xs text-[#4B5563] border border-[#E5E7EB]">
                  No FAQs added for this college yet.
                </div>
              ) : (
                collegeFaqs.map((f) => (
                  <div key={f.id} className="p-3 bg-white border border-[#E5E7EB] flex items-start justify-between gap-3 text-xs">
                    <div>
                      <strong className="text-black block">{f.question}</strong>
                      <p className="text-[#4B5563] mt-1">{f.answer}</p>
                    </div>
                    {confirmDeleteFaqId === f.id ? (
                      <div className="flex gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleDeleteFaq(f.id)}
                          className="px-2.5 py-1.5 bg-[#DC2626] text-white font-semibold"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteFaqId(null)}
                          className="px-2.5 py-1.5 border border-[#E5E7EB]"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteFaqId(f.id)}
                        aria-label="Delete FAQ"
                        className="p-2 border border-[#E5E7EB] hover:bg-[#DC2626] hover:text-white shrink-0"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
