import React, { useEffect, useState } from 'react';
import { Building2, Plus, Edit3, Trash2, Check, X, RefreshCw, AlertCircle, Eye, Image as ImageIcon, Upload } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { uploadFileToSupabase } from '../../utils/storageUpload';

export const AdminColleges: React.FC = () => {
  const [colleges, setColleges] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  // Modal / Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    category: 'Engineering',
    city: '',
    state: '',
    description: '',
    image: '',
    eligibility: '',
    admission_process: '',
    fees_info: '',
    official_website: '',
    is_published: true,
  });

  // Extra images modal
  const [isImagesModalOpen, setIsImagesModalOpen] = useState(false);
  const [selectedCollegeId, setSelectedCollegeId] = useState<string | null>(null);
  const [extraImages, setExtraImages] = useState<any[]>([]);
  const [newImgUrl, setNewImgUrl] = useState('');
  const [newImgCaption, setNewImgCaption] = useState('');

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
        { id: '2', name: 'Cambridge Global University', category: 'Medical', city: 'Cambridge', state: 'MA', is_published: true }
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
      setFormData(prev => ({ ...prev, image: publicUrl }));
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
      image: '',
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
      image: college.image || college.image_url || '',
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
      if (editingId) {
        const { error } = await supabase.from('colleges').update(formData).eq('id', editingId);
        if (error) throw error;
        setSuccessMsg('College updated successfully!');
      } else {
        const { error } = await supabase.from('colleges').insert([formData]);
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

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;
    try {
      const { error } = await supabase.from('colleges').delete().eq('id', id);
      if (error) throw error;
      setSuccessMsg('College deleted successfully');
      fetchColleges();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to delete college');
    }
  };

  const handleTogglePublish = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase.from('colleges').update({ is_published: !currentStatus }).eq('id', id);
      if (error) throw error;
      setColleges(colleges.map(c => c.id === id ? { ...c, is_published: !currentStatus } : c));
    } catch (err: any) {
      alert('Failed to update status: ' + err.message);
    }
  };

  // Extra images management
  const handleOpenImages = async (collegeId: string) => {
    setSelectedCollegeId(collegeId);
    setIsImagesModalOpen(true);
    try {
      const { data } = await supabase.from('college_images').select('*').eq('college_id', collegeId);
      setExtraImages(data || []);
    } catch (err) {
      setExtraImages([]);
    }
  };

  const handleAddGalleryImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedCollegeId) return;
    try {
      setUploading(true);
      const publicUrl = await uploadFileToSupabase(file, 'college-images');
      const { data, error } = await supabase.from('college_images').insert([{
        college_id: selectedCollegeId,
        image_url: publicUrl,
        caption: file.name
      }]).select('*').single();

      if (error) throw error;
      if (data) setExtraImages([...extraImages, data]);
      setSuccessMsg('Gallery image uploaded!');
      setTimeout(() => setSuccessMsg(null), 2000);
    } catch (err: any) {
      alert('Failed to upload image: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteImage = async (imgId: string) => {
    try {
      await supabase.from('college_images').delete().eq('id', imgId);
      setExtraImages(extraImages.filter(img => img.id !== imgId));
    } catch (err: any) {
      alert('Failed to delete image: ' + err.message);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-emerald-400">Management</span>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Colleges Directory</h1>
        </div>
        <button 
          onClick={handleOpenAdd}
          className="px-5 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-emerald-600/20 transition-all flex items-center gap-2 w-fit"
        >
          <Plus className="w-4 h-4" />
          <span>Add New College</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-400 text-xs flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}

      {/* Colleges Table */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
            <p className="text-xs text-slate-400 font-mono">Loading colleges...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900 text-slate-400 font-mono uppercase tracking-wider text-[11px]">
                  <th className="px-6 py-4">College Name</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Location</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {colleges.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500">No colleges found.</td>
                  </tr>
                ) : (
                  colleges.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-6 py-4 font-semibold text-white">{c.name}</td>
                      <td className="px-6 py-4 text-slate-300">{c.category || 'Engineering'}</td>
                      <td className="px-6 py-4 text-slate-400">{c.city}, {c.state}</td>
                      <td className="px-6 py-4">
                        <button 
                          onClick={() => handleTogglePublish(c.id, c.is_published)}
                          className={`px-3 py-1 rounded-full text-[10px] font-semibold transition-colors ${c.is_published !== false ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-800 text-slate-400'}`}
                        >
                          {c.is_published !== false ? 'Published' : 'Draft'}
                        </button>
                      </td>
                      <td className="px-6 py-4 text-right flex items-center justify-end gap-2">
                        <button onClick={() => handleOpenImages(c.id)} className="p-2 text-slate-400 hover:text-emerald-400 rounded-lg hover:bg-slate-800" title="Manage Gallery Images">
                          <ImageIcon className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleOpenEdit(c)} className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800" title="Edit College">
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(c.id, c.name)} className="p-2 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-800" title="Delete College">
                          <Trash2 className="w-4 h-4" />
                        </button>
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
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-8 flex flex-col gap-6 shadow-2xl my-8">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">{editingId ? 'Edit College' : 'Add New College'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleSaveCollege} className="flex flex-col gap-4 text-xs font-sans">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-slate-400 font-mono">College Name *</label>
                  <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="bg-slate-950 border border-slate-700 px-3.5 py-2.5 rounded-xl text-white" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-slate-400 font-mono">Category</label>
                  <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="bg-slate-950 border border-slate-700 px-3.5 py-2.5 rounded-xl text-white">
                    <option value="Engineering">Engineering</option>
                    <option value="Medical">Medical</option>
                    <option value="Technology">Technology</option>
                    <option value="Business">Business</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-slate-400 font-mono">City</label>
                  <input type="text" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} className="bg-slate-950 border border-slate-700 px-3.5 py-2.5 rounded-xl text-white" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-slate-400 font-mono">State / Country</label>
                  <input type="text" value={formData.state} onChange={e => setFormData({...formData, state: e.target.value})} className="bg-slate-950 border border-slate-700 px-3.5 py-2.5 rounded-xl text-white" />
                </div>
              </div>

              {/* Supabase Storage Upload for College Image */}
              <div className="flex flex-col gap-1.5">
                <label className="text-slate-400 font-mono">College Image (Upload to bucket: college-images)</label>
                <div className="flex items-center gap-3">
                  <label className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold cursor-pointer flex items-center gap-2 border border-slate-700">
                    <Upload className="w-4 h-4 text-emerald-400" />
                    <span>{uploading ? 'Uploading...' : 'Choose Image File'}</span>
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} disabled={uploading} className="hidden" />
                  </label>
                  <input type="text" value={formData.image} onChange={e => setFormData({...formData, image: e.target.value})} placeholder="Or paste image URL" className="flex-1 bg-slate-950 border border-slate-700 px-3.5 py-2 rounded-xl text-white font-mono text-[11px]" />
                </div>
                {formData.image && (
                  <div className="w-24 h-16 rounded-xl overflow-hidden border border-slate-700 mt-2">
                    <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-slate-400 font-mono">Description</label>
                <textarea rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="bg-slate-950 border border-slate-700 p-3 rounded-xl text-white" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-slate-400 font-mono">Eligibility</label>
                  <input type="text" value={formData.eligibility} onChange={e => setFormData({...formData, eligibility: e.target.value})} className="bg-slate-950 border border-slate-700 px-3.5 py-2.5 rounded-xl text-white" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-slate-400 font-mono">Fees Info</label>
                  <input type="text" value={formData.fees_info} onChange={e => setFormData({...formData, fees_info: e.target.value})} className="bg-slate-950 border border-slate-700 px-3.5 py-2.5 rounded-xl text-white" />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input type="checkbox" id="is_pub" checked={formData.is_published} onChange={e => setFormData({...formData, is_published: e.target.checked})} className="rounded bg-slate-950 border-slate-700 text-emerald-600 focus:ring-0 w-4 h-4" />
                <label htmlFor="is_pub" className="text-slate-300 font-mono text-xs">Published on public site</label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2.5 text-slate-400 hover:text-white">Cancel</button>
                <button type="submit" className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-semibold shadow-lg">Save College</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* College Images Modal */}
      {isImagesModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-8 flex flex-col gap-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Manage College Gallery Images</h3>
              <button onClick={() => setIsImagesModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <div className="flex flex-col gap-3 font-sans text-xs">
              <label className="text-slate-400 font-mono">Upload to bucket: college-images</label>
              <label className="px-4 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-semibold cursor-pointer flex items-center justify-center gap-2 border border-slate-700">
                <Upload className="w-4 h-4 text-emerald-400" />
                <span>{uploading ? 'Uploading Gallery Image...' : 'Upload Image File'}</span>
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleAddGalleryImage} disabled={uploading} className="hidden" />
              </label>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {extraImages.length === 0 ? (
                <div className="text-center py-6 text-slate-500 text-xs">No extra gallery images added yet.</div>
              ) : (
                extraImages.map(img => (
                  <div key={img.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <div className="flex items-center gap-3">
                      <img src={img.image_url} alt="" className="w-10 h-10 object-cover rounded-lg" />
                      <span className="text-xs text-slate-300 truncate max-w-xs">{img.caption || img.image_url}</span>
                    </div>
                    <button onClick={() => handleDeleteImage(img.id)} className="text-rose-400 hover:text-rose-300 p-1.5"><Trash2 className="w-4 h-4" /></button>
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
