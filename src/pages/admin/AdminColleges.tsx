import React, { useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, Check, RefreshCw, AlertCircle, Image as ImageIcon, Upload, X } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { uploadFileToSupabase } from '../../utils/storageUpload';

export const AdminColleges: React.FC = () => {
  const [colleges, setColleges] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    category: 'Engineering',
    city: '',
    state: '',
    description: '',
    image_url: '',
    eligibility: '',
    admission_process: '',
    fees_info: '',
    official_website: '',
    is_published: true,
  });

  const [isImagesModalOpen, setIsImagesModalOpen] = useState(false);
  const [selectedCollegeId, setSelectedCollegeId] = useState<string | null>(null);
  const [extraImages, setExtraImages] = useState<any[]>([]);

  useEffect(() => {
    fetchColleges();
  }, []);

  async function fetchColleges() {
    try {
      setLoading(true);
      setError(null);
      const { data, error } = await supabase.from('colleges').select('*').order('name');
      if (error) throw error;
      setColleges(data || []);
    } catch (err: any) {
      console.warn('Colleges fetch warning:', err.message);
      setColleges([
        { id: '1', name: 'Stanford Institute of Technology', category: 'Engineering', city: 'Stanford', state: 'CA', is_published: true },
        { id: '2', name: 'Cambridge Global University', category: 'Medical', city: 'Cambridge', state: 'MA', is_published: true },
      ]);
    } finally {
      setLoading(false);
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
      setSuccessMsg('Image uploaded successfully to Supabase Storage!');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({
      name: '',
      category: 'Engineering',
      city: '',
      state: '',
      description: '',
      image_url: '',
      eligibility: '',
      admission_process: '',
      fees_info: '',
      official_website: '',
      is_published: true,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (college: any) => {
    setEditingId(college.id);
    setFormData({
      name: college.name || '',
      category: college.category || 'Engineering',
      city: college.city || '',
      state: college.state || '',
      description: college.description || '',
      image_url: college.image_url || college.image || '',
      eligibility: college.eligibility || '',
      admission_process: college.admission_process || '',
      fees_info: college.fees_info || '',
      official_website: college.official_website || '',
      is_published: college.is_published ?? true,
    });
    setIsModalOpen(true);
  };

  const handleSaveCollege = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('College name is required');
      return;
    }

    try {
      setError(null);
      const payload = {
        name: formData.name.trim(),
        category: formData.category.trim() || 'Engineering',
        city: formData.city.trim() || null,
        state: formData.state.trim() || null,
        description: formData.description.trim() || null,
        image_url: formData.image_url.trim() || null,
        eligibility: formData.eligibility.trim() || null,
        admission_process: formData.admission_process.trim() || null,
        fees_info: formData.fees_info.trim() || null,
        official_website: formData.official_website.trim() || null,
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
        .insert([
          {
            college_id: selectedCollegeId,
            image_url: publicUrl,
            caption: file.name,
          },
        ])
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
      await supabase.from('college_images').delete().eq('id', imgId);
      setExtraImages(extraImages.filter((img) => img.id !== imgId));
    } catch (err: any) {
      setError('Failed to delete image: ' + err.message);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="border-b border-[#E5E7EB] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="eyebrow text-xs uppercase tracking-[0.12em]">Management</span>
          <h1 className="text-3xl font-bold text-[#000000] tracking-tight mt-1">Colleges Directory</h1>
        </div>
        <button
          type="button"
          onClick={handleOpenAdd}
          className="button min-h-[44px] text-xs flex items-center gap-2 w-fit"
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

      {/* Colleges Table */}
      <div className="bg-[#FFFFFF] border border-[#E5E7EB]">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <RefreshCw className="w-6 h-6 text-[#000000] animate-spin" aria-hidden="true" />
            <p className="text-xs text-[#4B5563]">Loading colleges...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E5E7EB] bg-[#F5F5F5] text-[#000000] uppercase tracking-[0.08em] text-[11px] font-semibold">
                  <th className="px-6 py-4">College Name</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Location</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {colleges.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-[#4B5563]">
                      No colleges found.
                    </td>
                  </tr>
                ) : (
                  colleges.map((c) => (
                    <tr key={c.id} className="hover:bg-[#F5F5F5] transition-colors">
                      <td className="px-6 py-4 font-semibold text-[#000000]">{c.name}</td>
                      <td className="px-6 py-4 text-[#4B5563]">{c.category || 'Engineering'}</td>
                      <td className="px-6 py-4 text-[#4B5563]">
                        {[c.city, c.state].filter(Boolean).join(', ') || '-'}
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
                            onClick={() => handleOpenImages(c.id)}
                            aria-label={`Manage gallery images for ${c.name}`}
                            className="min-h-[36px] min-w-[36px] p-2 border border-[#E5E7EB] bg-[#FFFFFF] text-[#000000] hover:bg-[#DC2626] hover:border-[#DC2626] hover:text-[#FFFFFF] transition-colors flex items-center justify-center"
                            title="Manage Gallery Images"
                          >
                            <ImageIcon className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(c)}
                            aria-label={`Edit ${c.name}`}
                            className="min-h-[36px] min-w-[36px] p-2 border border-[#E5E7EB] bg-[#FFFFFF] text-[#000000] hover:bg-[#DC2626] hover:border-[#DC2626] hover:text-[#FFFFFF] transition-colors flex items-center justify-center"
                            title="Edit College"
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
                              aria-label={`Delete ${c.name}`}
                              className="min-h-[36px] min-w-[36px] p-2 border border-[#E5E7EB] bg-[#FFFFFF] text-[#000000] hover:bg-[#DC2626] hover:border-[#DC2626] hover:text-[#FFFFFF] transition-colors flex items-center justify-center"
                              title="Delete College"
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
        )}
      </div>

      {/* Add / Edit College Modal */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="college-modal-title"
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="bg-[#FFFFFF] border-2 border-[#000000] max-w-2xl w-full p-6 sm:p-8 flex flex-col gap-6 my-8">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
              <h2 id="college-modal-title" className="text-lg font-bold text-[#000000]">
                {editingId ? 'Edit College' : 'Add New College'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close modal"
                className="min-h-[36px] min-w-[36px] border border-[#E5E7EB] flex items-center justify-center text-[#000000] hover:bg-[#DC2626] hover:border-[#DC2626] hover:text-[#FFFFFF] transition-colors"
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
                  <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">Category *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000]"
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Management">Management</option>
                    <option value="Medical">Medical</option>
                    <option value="Technology">Technology</option>
                    <option value="Business">Business</option>
                    <option value="Arts & Science">Arts &amp; Science</option>
                    <option value="Law">Law</option>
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
                  <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">State / Country</label>
                  <input
                    type="text"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000]"
                  />
                </div>
              </div>

              {/* Supabase Storage Upload for College Image */}
              <div className="flex flex-col gap-1.5">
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
                {formData.image_url && (
                  <div className="w-24 h-16 overflow-hidden border border-[#E5E7EB] mt-2">
                    <img src={formData.image_url} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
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
                  <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">Fees Info</label>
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

              <div className="flex items-center gap-2.5 pt-2">
                <input
                  type="checkbox"
                  id="is_pub"
                  checked={formData.is_published}
                  onChange={(e) => setFormData({ ...formData, is_published: e.target.checked })}
                  className="w-4 h-4 accent-[#000000]"
                />
                <label htmlFor="is_pub" className="text-[#000000] text-xs font-medium">
                  Published on public site
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E5E7EB]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="button button--outline min-h-[44px] text-xs"
                >
                  Cancel
                </button>
                <button type="submit" className="button min-h-[44px] text-xs">
                  Save College
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* College Images Modal */}
      {isImagesModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="gallery-modal-title"
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
        >
          <div className="bg-[#FFFFFF] border-2 border-[#000000] max-w-xl w-full p-6 sm:p-8 flex flex-col gap-6">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
              <h2 id="gallery-modal-title" className="text-base font-bold text-[#000000]">
                Manage College Gallery Images
              </h2>
              <button
                type="button"
                onClick={() => setIsImagesModalOpen(false)}
                aria-label="Close modal"
                className="min-h-[36px] min-w-[36px] border border-[#E5E7EB] flex items-center justify-center text-[#000000] hover:bg-[#DC2626] hover:border-[#DC2626] hover:text-[#FFFFFF] transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-col gap-3 text-xs">
              <span className="text-[#4B5563] font-semibold uppercase tracking-[0.08em]">
                Upload to bucket: college-images
              </span>
              <label className="min-h-[44px] px-4 py-3 bg-[#F5F5F5] hover:bg-[#000000] hover:text-[#FFFFFF] text-[#000000] font-semibold cursor-pointer flex items-center justify-center gap-2 border border-[#000000] transition-colors">
                <Upload className="w-4 h-4" aria-hidden="true" />
                <span>{uploading ? 'Uploading Gallery Image...' : 'Upload Image File'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleAddGalleryImage}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {extraImages.length === 0 ? (
                <div className="text-center py-6 text-[#4B5563] text-xs border border-[#E5E7EB] bg-[#F5F5F5]">
                  No extra gallery images added yet.
                </div>
              ) : (
                extraImages.map((img) => (
                  <div
                    key={img.id}
                    className="flex items-center justify-between p-3 bg-[#F5F5F5] border border-[#E5E7EB]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img src={img.image_url} alt={img.caption || 'Gallery item'} className="w-10 h-10 object-cover border border-[#E5E7EB]" />
                      <span className="text-xs text-[#000000] truncate max-w-xs">{img.caption || img.image_url}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteImage(img.id)}
                      aria-label="Delete image"
                      className="min-h-[36px] min-w-[36px] p-1.5 border border-[#E5E7EB] bg-[#FFFFFF] text-[#000000] hover:bg-[#DC2626] hover:border-[#DC2626] hover:text-[#FFFFFF] transition-colors flex items-center justify-center"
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
