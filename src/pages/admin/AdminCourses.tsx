import React, { useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, Check, RefreshCw, AlertCircle, Layers, FileText, Upload, X } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { uploadFileToSupabase } from '../../utils/storageUpload';

export const AdminCourses: React.FC = () => {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingBrochure, setUploadingBrochure] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    category: 'Career Guidance',
    duration: '',
    level: 'Beginner',
    mode: 'Online',
    fee: '0',
    description: '',
    image_url: '',
    brochure_url: '',
    is_published: true,
  });

  const [isTopicsModalOpen, setIsTopicsModalOpen] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [topics, setTopics] = useState<any[]>([]);
  const [newTopicTitle, setNewTopicTitle] = useState('');

  useEffect(() => {
    fetchCourses();
  }, []);

  async function fetchCourses() {
    try {
      setLoading(true);
      setError(null);
      const { data, error } = await supabase.from('courses').select('*').order('title');
      if (error) throw error;
      setCourses(data || []);
    } catch (err: any) {
      console.warn('Courses fetch warning:', err.message);
      setCourses([
        { id: '101', title: 'Full-Stack Cloud Architecture', category: 'Technology', duration: '12 Weeks', level: 'Advanced', mode: 'Online', fee: 499, is_published: true },
        { id: '102', title: 'Advanced PostgreSQL Database Design', category: 'Technology', duration: '8 Weeks', level: 'Intermediate', mode: 'Online', fee: 349, is_published: true },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingImage(true);
      setError(null);
      const publicUrl = await uploadFileToSupabase(file, 'course-images');
      setFormData((prev) => ({ ...prev, image_url: publicUrl }));
      setSuccessMsg('Course image uploaded successfully!');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Image upload failed');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleBrochureFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingBrochure(true);
      setError(null);
      const publicUrl = await uploadFileToSupabase(file, 'course-brochures');
      setFormData((prev) => ({ ...prev, brochure_url: publicUrl }));
      setSuccessMsg('Brochure PDF uploaded successfully!');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Brochure upload failed');
    } finally {
      setUploadingBrochure(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({
      title: '',
      category: 'Career Guidance',
      duration: '',
      level: 'Beginner',
      mode: 'Online',
      fee: '0',
      description: '',
      image_url: '',
      brochure_url: '',
      is_published: true,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (course: any) => {
    setEditingId(course.id);
    setFormData({
      title: course.title || '',
      category: course.category || 'Career Guidance',
      duration: course.duration || '',
      level: course.level || 'Beginner',
      mode: course.mode || 'Online',
      fee: course.fee !== undefined && course.fee !== null ? String(course.fee) : '0',
      description: course.description || '',
      image_url: course.image_url || course.image || '',
      brochure_url: course.brochure_url || '',
      is_published: course.is_published ?? true,
    });
    setIsModalOpen(true);
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setError('Course title is required');
      return;
    }

    const parsedFee = formData.fee.trim() === '' ? 0 : Number(formData.fee);
    if (Number.isNaN(parsedFee) || parsedFee < 0) {
      setError('Course fee must be a valid non-negative number');
      return;
    }

    try {
      setError(null);
      const payload = {
        title: formData.title.trim(),
        category: formData.category.trim() || 'Career Guidance',
        duration: formData.duration.trim() || null,
        level: formData.level.trim() || 'Beginner',
        mode: formData.mode.trim() || 'Online',
        fee: parsedFee,
        description: formData.description.trim() || null,
        image_url: formData.image_url.trim() || null,
        brochure_url: formData.brochure_url.trim() || null,
        is_published: formData.is_published,
      };

      if (editingId) {
        const { error } = await supabase
          .from('courses')
          .update({ ...payload, updated_at: new Date().toISOString() })
          .eq('id', editingId);
        if (error) throw error;
        setSuccessMsg('Course updated successfully!');
      } else {
        const { error } = await supabase.from('courses').insert([payload]);
        if (error) throw error;
        setSuccessMsg('Course added successfully!');
      }
      setIsModalOpen(false);
      fetchCourses();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to save course');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      setError(null);
      const { error } = await supabase.from('courses').delete().eq('id', id);
      if (error) throw error;
      setConfirmDeleteId(null);
      setSuccessMsg('Course deleted successfully');
      fetchCourses();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to delete course');
    }
  };

  const handleTogglePublish = async (id: string, currentStatus: boolean) => {
    try {
      setError(null);
      const { error } = await supabase.from('courses').update({ is_published: !currentStatus }).eq('id', id);
      if (error) throw error;
      setCourses(courses.map((c) => (c.id === id ? { ...c, is_published: !currentStatus } : c)));
    } catch (err: any) {
      setError('Failed to update status: ' + err.message);
    }
  };

  const handleOpenTopics = async (courseId: string) => {
    setSelectedCourseId(courseId);
    setIsTopicsModalOpen(true);
    try {
      const { data } = await supabase
        .from('course_topics')
        .select('*')
        .eq('course_id', courseId)
        .order('sort_order', { ascending: true });
      setTopics(data || []);
    } catch {
      setTopics([]);
    }
  };

  const handleAddTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopicTitle.trim() || !selectedCourseId) return;
    try {
      setError(null);
      const nextSortOrder = topics.length + 1;
      const { data, error } = await supabase
        .from('course_topics')
        .insert([
          {
            course_id: selectedCourseId,
            title: newTopicTitle,
            sort_order: nextSortOrder,
          },
        ])
        .select('*')
        .single();

      if (error) throw error;
      if (data) setTopics([...topics, data]);
      setNewTopicTitle('');
    } catch (err: any) {
      setError('Failed to add topic: ' + err.message);
    }
  };

  const handleDeleteTopic = async (topicId: string) => {
    try {
      setError(null);
      await supabase.from('course_topics').delete().eq('id', topicId);
      setTopics(topics.filter((t) => t.id !== topicId));
    } catch (err: any) {
      setError('Failed to delete topic: ' + err.message);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="border-b border-[#E5E7EB] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <span className="eyebrow text-xs uppercase tracking-[0.12em]">Management</span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#000000] tracking-tight mt-1 break-words">Courses Catalog</h1>
        </div>
        <button
          type="button"
          onClick={handleOpenAdd}
          className="button min-h-[44px] text-xs flex items-center justify-center gap-2 w-full sm:w-auto"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add New Course</span>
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

      {/* Courses List / Table */}
      <div className="bg-[#FFFFFF] border border-[#E5E7EB]">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <RefreshCw className="w-6 h-6 text-[#000000] animate-spin" aria-hidden="true" />
            <p className="text-xs text-[#4B5563]">Loading courses...</p>
          </div>
        ) : (
          <>
            {/* Mobile Stacked Cards */}
            <div className="md:hidden divide-y divide-[#E5E7EB]">
              {courses.length === 0 ? (
                <div className="px-4 py-12 text-center text-xs text-[#4B5563]">
                  No courses found.
                </div>
              ) : (
                courses.map((c) => (
                  <div key={c.id} className="p-4 flex flex-col gap-3 min-w-0">
                    <div className="flex flex-col gap-1 min-w-0">
                      <h2 className="font-semibold text-sm text-[#000000] break-words">{c.title}</h2>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B5563]">
                        <span>{c.duration || '-'}</span>
                        <span>·</span>
                        <span>{c.level || '-'}</span>
                        <span>·</span>
                        <span className="text-[#000000] font-bold tabular-nums">
                          {c.fee === 0 || c.fee === '0' ? 'Free' : c.fee != null ? `₹${c.fee}` : c.price || 'Free'}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E5E7EB]">
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(c.id, c.is_published)}
                        className={`min-h-[44px] px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] border transition-colors ${
                          c.is_published !== false
                            ? 'bg-[#000000] text-[#FFFFFF] border-[#000000] hover:bg-[#DC2626] hover:border-[#DC2626]'
                            : 'bg-[#FFFFFF] text-[#4B5563] border-[#E5E7EB] hover:border-[#000000] hover:text-[#000000]'
                        }`}
                      >
                        {c.is_published !== false ? 'Published' : 'Draft'}
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenTopics(c.id)}
                          aria-label={`Manage syllabus topics for ${c.title}`}
                          className="min-h-[44px] min-w-[44px] p-2 border border-[#E5E7EB] bg-[#FFFFFF] text-[#000000] hover:bg-[#DC2626] hover:border-[#DC2626] hover:text-[#FFFFFF] transition-colors flex items-center justify-center"
                          title="Manage Syllabus Topics"
                        >
                          <Layers className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(c)}
                          aria-label={`Edit ${c.title}`}
                          className="min-h-[44px] min-w-[44px] p-2 border border-[#E5E7EB] bg-[#FFFFFF] text-[#000000] hover:bg-[#DC2626] hover:border-[#DC2626] hover:text-[#FFFFFF] transition-colors flex items-center justify-center"
                          title="Edit Course"
                        >
                          <Edit3 className="w-4 h-4" aria-hidden="true" />
                        </button>
                        {confirmDeleteId === c.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDelete(c.id)}
                              className="min-h-[44px] px-3 bg-[#DC2626] text-[#FFFFFF] text-xs font-semibold"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="min-h-[44px] px-3 border border-[#E5E7EB] bg-[#FFFFFF] text-[#000000] text-xs font-semibold"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(c.id)}
                            aria-label={`Delete ${c.title}`}
                            className="min-h-[44px] min-w-[44px] p-2 border border-[#E5E7EB] bg-[#FFFFFF] text-[#000000] hover:bg-[#DC2626] hover:border-[#DC2626] hover:text-[#FFFFFF] transition-colors flex items-center justify-center"
                            title="Delete Course"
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
                    <th className="px-6 py-4">Course Title</th>
                    <th className="px-6 py-4">Duration</th>
                    <th className="px-6 py-4">Level</th>
                    <th className="px-6 py-4">Fee</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {courses.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-[#4B5563]">
                        No courses found.
                      </td>
                    </tr>
                  ) : (
                    courses.map((c) => (
                      <tr key={c.id} className="hover:bg-[#F5F5F5] transition-colors">
                        <td className="px-6 py-4 font-semibold text-[#000000]">{c.title}</td>
                        <td className="px-6 py-4 text-[#4B5563]">{c.duration || '-'}</td>
                        <td className="px-6 py-4 text-[#4B5563]">{c.level || '-'}</td>
                        <td className="px-6 py-4 text-[#000000] font-bold tabular-nums">
                          {c.fee === 0 || c.fee === '0' ? 'Free' : c.fee != null ? `₹${c.fee}` : c.price || 'Free'}
                        </td>
                        <td className="px-6 py-4">
                          <button
                            type="button"
                            onClick={() => handleTogglePublish(c.id, c.is_published)}
                            className={`px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] border transition-colors ${
                              c.is_published !== false
                                ? 'bg-[#000000] text-[#FFFFFF] border-[#000000] hover:bg-[#DC2626] hover:border-[#DC2626]'
                                : 'bg-[#FFFFFF] text-[#4B5563] border-[#E5E7EB] hover:border-[#000000] hover:text-[#000000]'
                            }`}
                          >
                            {c.is_published !== false ? 'Published' : 'Draft'}
                          </button>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenTopics(c.id)}
                              aria-label={`Manage syllabus topics for ${c.title}`}
                              className="min-h-[36px] min-w-[36px] p-2 border border-[#E5E7EB] bg-[#FFFFFF] text-[#000000] hover:bg-[#DC2626] hover:border-[#DC2626] hover:text-[#FFFFFF] transition-colors flex items-center justify-center"
                              title="Manage Syllabus Topics"
                            >
                              <Layers className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(c)}
                              aria-label={`Edit ${c.title}`}
                              className="min-h-[36px] min-w-[36px] p-2 border border-[#E5E7EB] bg-[#FFFFFF] text-[#000000] hover:bg-[#DC2626] hover:border-[#DC2626] hover:text-[#FFFFFF] transition-colors flex items-center justify-center"
                              title="Edit Course"
                            >
                              <Edit3 className="w-4 h-4" aria-hidden="true" />
                            </button>
                            {confirmDeleteId === c.id ? (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleDelete(c.id)}
                                  className="min-h-[36px] px-2.5 bg-[#DC2626] text-[#FFFFFF] text-[11px] font-semibold"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="min-h-[36px] px-2.5 border border-[#E5E7EB] bg-[#FFFFFF] text-[#000000] text-[11px] font-semibold"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(c.id)}
                                aria-label={`Delete ${c.title}`}
                                className="min-h-[36px] min-w-[36px] p-2 border border-[#E5E7EB] bg-[#FFFFFF] text-[#000000] hover:bg-[#DC2626] hover:border-[#DC2626] hover:text-[#FFFFFF] transition-colors flex items-center justify-center"
                                title="Delete Course"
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

      {/* Add / Edit Course Modal */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="course-modal-title"
          className="fixed inset-0 z-50 bg-black/75 flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto"
        >
          <div className="bg-[#FFFFFF] border-2 border-[#000000] max-w-2xl w-full max-h-[92dvh] overflow-y-auto p-5 sm:p-8 flex flex-col gap-5 sm:gap-6 my-auto">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
              <h2 id="course-modal-title" className="text-lg font-bold text-[#000000]">
                {editingId ? 'Edit Course' : 'Add New Course'}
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

            <form onSubmit={handleSaveCourse} className="flex flex-col gap-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">Course Title *</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000]"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">Category</label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    placeholder="Career Guidance"
                    className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">Duration</label>
                  <input
                    type="text"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    placeholder="12 Weeks"
                    className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000]"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">Level</label>
                  <select
                    value={formData.level}
                    onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                    className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000]"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">Mode</label>
                  <select
                    value={formData.mode}
                    onChange={(e) => setFormData({ ...formData, mode: e.target.value })}
                    className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000]"
                  >
                    <option value="Online">Online</option>
                    <option value="Offline">Offline</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">Fee (Numeric)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.fee}
                    onChange={(e) => setFormData({ ...formData, fee: e.target.value })}
                    placeholder="0"
                    className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#000000] tabular-nums focus:outline-none focus:border-[#000000]"
                  />
                </div>
              </div>

              {/* Course Image Upload */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">
                  Course Image (Bucket: course-images)
                </label>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <label className="min-h-[44px] px-4 py-2.5 bg-[#F5F5F5] hover:bg-[#000000] hover:text-[#FFFFFF] text-[#000000] text-xs font-semibold cursor-pointer flex items-center justify-center gap-2 border border-[#000000] transition-colors">
                    <Upload className="w-4 h-4" aria-hidden="true" />
                    <span>{uploadingImage ? 'Uploading...' : 'Choose Image File'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageFileChange}
                      disabled={uploadingImage}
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

              {/* Course Brochure Upload */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">
                  Course Brochure PDF (Bucket: course-brochures)
                </label>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <label className="min-h-[44px] px-4 py-2.5 bg-[#F5F5F5] hover:bg-[#000000] hover:text-[#FFFFFF] text-[#000000] text-xs font-semibold cursor-pointer flex items-center justify-center gap-2 border border-[#000000] transition-colors">
                    <FileText className="w-4 h-4" aria-hidden="true" />
                    <span>{uploadingBrochure ? 'Uploading PDF...' : 'Choose PDF File'}</span>
                    <input
                      type="file"
                      accept="application/pdf"
                      onChange={handleBrochureFileChange}
                      disabled={uploadingBrochure}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    value={formData.brochure_url}
                    onChange={(e) => setFormData({ ...formData, brochure_url: e.target.value })}
                    placeholder="Or paste brochure URL"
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

              <div className="flex items-center gap-2.5 pt-2">
                <input
                  type="checkbox"
                  id="is_pub_c"
                  checked={formData.is_published}
                  onChange={(e) => setFormData({ ...formData, is_published: e.target.checked })}
                  className="w-4 h-4 accent-[#000000]"
                />
                <label htmlFor="is_pub_c" className="text-[#000000] text-xs font-medium">
                  Published on public site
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
                  Save Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Course Topics Modal */}
      {isTopicsModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="topics-modal-title"
          className="fixed inset-0 z-50 bg-black/75 flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto"
        >
          <div className="bg-[#FFFFFF] border-2 border-[#000000] max-w-xl w-full max-h-[92dvh] overflow-y-auto p-5 sm:p-8 flex flex-col gap-5 sm:gap-6 my-auto">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
              <h2 id="topics-modal-title" className="text-base font-bold text-[#000000]">
                Manage Course Syllabus Topics
              </h2>
              <button
                type="button"
                onClick={() => setIsTopicsModalOpen(false)}
                aria-label="Close modal"
                className="min-h-[44px] min-w-[44px] border border-[#E5E7EB] flex items-center justify-center text-[#000000] hover:bg-[#DC2626] hover:border-[#DC2626] hover:text-[#FFFFFF] transition-colors shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleAddTopic} className="flex flex-col gap-3 text-xs">
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  required
                  placeholder="Topic title (e.g. Module 1: React Basics)"
                  value={newTopicTitle}
                  onChange={(e) => setNewTopicTitle(e.target.value)}
                  className="flex-1 min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000]"
                />
                <button type="submit" className="button min-h-[44px] text-xs whitespace-nowrap w-full sm:w-auto">
                  Add Topic
                </button>
              </div>
            </form>

            <div className="space-y-2 max-h-60 overflow-y-auto text-xs">
              {topics.length === 0 ? (
                <div className="text-center py-6 text-[#4B5563] border border-[#E5E7EB] bg-[#F5F5F5]">
                  No syllabus topics added yet.
                </div>
              ) : (
                topics.map((t, idx) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between gap-2 p-3 bg-[#F5F5F5] border border-[#E5E7EB]"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <span className="text-[#DC2626] font-bold tabular-nums shrink-0">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <span className="text-[#000000] font-medium truncate">{t.title}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteTopic(t.id)}
                      aria-label={`Delete topic ${t.title}`}
                      className="min-h-[44px] min-w-[44px] p-1.5 border border-[#E5E7EB] bg-[#FFFFFF] text-[#000000] hover:bg-[#DC2626] hover:border-[#DC2626] hover:text-[#FFFFFF] transition-colors flex items-center justify-center shrink-0"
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
    </div>
  );
};
