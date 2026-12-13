import React, { useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, Check, RefreshCw, AlertCircle, Upload, X, BadgeCheck } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { uploadFileToSupabase } from '../../utils/storageUpload';

const EMPTY_FORM = {
  full_name: '',
  city: '',
  state: '',
  photo_url: '',
  years_experience: '',
  successful_admissions: '',
  is_verified: false,
  is_published: true,
};

export const AdminCounsellors: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'directory' | 'applications'>('directory');
  const [counsellors, setCounsellors] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });

  useEffect(() => {
    fetchAll();
  }, []);

  async function fetchAll() {
    try {
      setLoading(true);
      setError(null);
      const [cRes, appRes] = await Promise.all([
        supabase.from('counsellors').select('*').order('full_name', { ascending: true }),
        supabase.from('counsellor_applications').select('*').order('created_at', { ascending: false }),
      ]);
      if (cRes.error) throw cRes.error;
      setCounsellors(cRes.data || []);
      setApplications(appRes.data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load counsellors.');
    } finally {
      setLoading(false);
    }
  }

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      setError(null);
      const url = await uploadFileToSupabase(file, 'website-assets');
      setForm((prev) => ({ ...prev, photo_url: url }));
    } catch (err: any) {
      setError(err.message || 'Photo upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (row: any) => {
    setEditingId(row.id);
    setForm({
      full_name: row.full_name || '',
      city: row.city || '',
      state: row.state || '',
      photo_url: row.photo_url || '',
      years_experience: row.years_experience != null ? String(row.years_experience) : '',
      successful_admissions: row.successful_admissions != null ? String(row.successful_admissions) : '',
      is_verified: Boolean(row.is_verified),
      is_published: row.is_published ?? true,
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.full_name.trim()) {
      setError('Full name is required.');
      return;
    }

    try {
      setError(null);
      const payload = {
        full_name: form.full_name.trim(),
        city: form.city.trim() || null,
        state: form.state.trim() || null,
        photo_url: form.photo_url.trim() || null,
        years_experience: form.years_experience.trim() ? parseInt(form.years_experience, 10) : null,
        successful_admissions: form.successful_admissions.trim() ? parseInt(form.successful_admissions, 10) : null,
        is_verified: form.is_verified,
        is_published: form.is_published,
      };

      if (editingId) {
        const { error: err } = await supabase.from('counsellors').update(payload).eq('id', editingId);
        if (err) throw err;
        setSuccessMsg('Counsellor updated!');
      } else {
        const { error: err } = await supabase.from('counsellors').insert([payload]);
        if (err) throw err;
        setSuccessMsg('Counsellor added!');
      }
      setIsModalOpen(false);
      fetchAll();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to save counsellor.');
    }
  };

  const handleTogglePublish = async (id: string, current: boolean) => {
    try {
      const { error: err } = await supabase.from('counsellors').update({ is_published: !current }).eq('id', id);
      if (err) throw err;
      setCounsellors(counsellors.map((c) => (c.id === id ? { ...c, is_published: !current } : c)));
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error: err } = await supabase.from('counsellors').delete().eq('id', id);
      if (err) throw err;
      setConfirmDeleteId(null);
      setSuccessMsg('Counsellor deleted.');
      fetchAll();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleUpdateAppStatus = async (id: string, nextStatus: string) => {
    try {
      setError(null);
      const { error: err } = await supabase
        .from('counsellor_applications')
        .update({ status: nextStatus })
        .eq('id', id);
      if (err) throw err;
      setApplications(applications.map((a) => (a.id === id ? { ...a, status: nextStatus } : a)));
      setSuccessMsg('Application status updated.');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to update status.');
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="border-b border-[#E5E7EB] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <span className="eyebrow text-xs uppercase tracking-[0.12em]">Mentors &amp; Applications</span>
          <h1 className="text-2xl sm:text-3xl font-bold text-black tracking-tight mt-1">Counsellors</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="grid grid-cols-2 border border-black bg-white">
            <button
              type="button"
              onClick={() => setActiveTab('directory')}
              className={`min-h-[44px] px-4 py-2 text-xs font-semibold tabular-nums ${
                activeTab === 'directory' ? 'bg-black text-white' : 'bg-white text-black hover:bg-[#F5F5F5]'
              }`}
            >
              Directory ({counsellors.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('applications')}
              className={`min-h-[44px] px-4 py-2 text-xs font-semibold border-l border-black tabular-nums ${
                activeTab === 'applications' ? 'bg-black text-white' : 'bg-white text-black hover:bg-[#F5F5F5]'
              }`}
            >
              Applications ({applications.length})
            </button>
          </div>
          {activeTab === 'directory' && (
            <button type="button" onClick={handleOpenAdd} className="button min-h-[44px] text-xs">
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add Counsellor</span>
            </button>
          )}
        </div>
      </div>

      {successMsg && (
        <div role="status" className="p-4 bg-[#F5F5F5] border border-black text-black text-xs font-medium flex items-center gap-2">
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

      {loading ? (
        <div className="py-16 flex flex-col items-center justify-center gap-3">
          <RefreshCw className="w-6 h-6 animate-spin" aria-hidden="true" />
          <span className="text-xs text-[#4B5563]">Loading counsellors...</span>
        </div>
      ) : activeTab === 'directory' ? (
        <div className="bg-white border border-[#E5E7EB]">
          <div className="md:hidden divide-y divide-[#E5E7EB]">
            {counsellors.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#4B5563]">No counsellors added yet.</div>
            ) : (
              counsellors.map((c) => (
                <div key={c.id} className="p-4 flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    {c.photo_url && (
                      <img src={c.photo_url} alt={c.full_name} className="w-12 h-12 object-cover border border-[#E5E7EB]" />
                    )}
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h2 className="text-sm font-bold text-black">{c.full_name}</h2>
                        {c.is_verified && <BadgeCheck className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />}
                      </div>
                      <span className="text-xs text-[#4B5563]">
                        {[c.city, c.state].filter(Boolean).join(', ') || 'Pan-India'} · {c.years_experience ?? 0} yrs
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E5E7EB]">
                    <button
                      type="button"
                      onClick={() => handleTogglePublish(c.id, c.is_published)}
                      className={`min-h-[44px] px-3 py-2 text-[11px] font-semibold uppercase border ${
                        c.is_published ? 'bg-black text-white border-black' : 'bg-white text-[#4B5563] border-[#E5E7EB]'
                      }`}
                    >
                      {c.is_published ? 'Published' : 'Draft'}
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button type="button" onClick={() => handleOpenEdit(c)} aria-label={`Edit ${c.full_name}`} className="min-h-[44px] min-w-[44px] p-2 border border-[#E5E7EB] flex items-center justify-center">
                        <Edit3 className="w-4 h-4" aria-hidden="true" />
                      </button>
                      {confirmDeleteId === c.id ? (
                        <div className="flex gap-1">
                          <button type="button" onClick={() => handleDelete(c.id)} className="min-h-[44px] px-3 bg-[#DC2626] text-white text-xs font-semibold">Confirm</button>
                          <button type="button" onClick={() => setConfirmDeleteId(null)} className="min-h-[44px] px-3 border border-[#E5E7EB] text-xs">Cancel</button>
                        </div>
                      ) : (
                        <button type="button" onClick={() => setConfirmDeleteId(c.id)} aria-label={`Delete ${c.full_name}`} className="min-h-[44px] min-w-[44px] p-2 border border-[#E5E7EB] flex items-center justify-center hover:bg-[#DC2626] hover:text-white">
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F5F5F5] border-b border-[#E5E7EB] text-[11px] uppercase tracking-wider font-semibold">
                  <th className="px-5 py-4">Name</th>
                  <th className="px-5 py-4">Location</th>
                  <th className="px-5 py-4">Experience</th>
                  <th className="px-5 py-4">Admissions</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {counsellors.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-[#4B5563]">No counsellors found.</td>
                  </tr>
                ) : (
                  counsellors.map((c) => (
                    <tr key={c.id} className="hover:bg-[#F5F5F5]">
                      <td className="px-5 py-4 font-bold text-black">
                        <div className="flex items-center gap-2">
                          <span>{c.full_name}</span>
                          {c.is_verified && <BadgeCheck className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-[#4B5563]">{[c.city, c.state].filter(Boolean).join(', ') || '—'}</td>
                      <td className="px-5 py-4 tabular-nums">{c.years_experience != null ? `${c.years_experience} yrs` : '—'}</td>
                      <td className="px-5 py-4 tabular-nums">{c.successful_admissions ?? '—'}</td>
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => handleTogglePublish(c.id, c.is_published)}
                          className={`px-3 py-1 text-[11px] font-semibold uppercase border ${
                            c.is_published ? 'bg-black text-white border-black' : 'bg-white text-[#4B5563] border-[#E5E7EB]'
                          }`}
                        >
                          {c.is_published ? 'Published' : 'Draft'}
                        </button>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button type="button" onClick={() => handleOpenEdit(c)} aria-label={`Edit ${c.full_name}`} className="p-2 border border-[#E5E7EB] bg-white hover:bg-black hover:text-white">
                            <Edit3 className="w-4 h-4" aria-hidden="true" />
                          </button>
                          {confirmDeleteId === c.id ? (
                            <div className="flex gap-1">
                              <button type="button" onClick={() => handleDelete(c.id)} className="px-2.5 py-1.5 bg-[#DC2626] text-white font-semibold">Confirm</button>
                              <button type="button" onClick={() => setConfirmDeleteId(null)} className="px-2.5 py-1.5 border border-[#E5E7EB] bg-white">Cancel</button>
                            </div>
                          ) : (
                            <button type="button" onClick={() => setConfirmDeleteId(c.id)} aria-label={`Delete ${c.full_name}`} className="p-2 border border-[#E5E7EB] bg-white hover:bg-[#DC2626] hover:text-white">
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
        </div>
      ) : (
        <div className="space-y-4">
          {applications.length === 0 ? (
            <div className="py-16 text-center text-[#4B5563] bg-[#F5F5F5] border border-[#E5E7EB]">
              No counsellor applications submitted yet.
            </div>
          ) : (
            applications.map((app) => (
              <div key={app.id} className="bg-white border border-[#E5E7EB] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex flex-col gap-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-black">{app.name}</h2>
                    <span className="text-xs text-[#4B5563] tabular-nums">
                      {new Date(app.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-[#4B5563]">
                    <span className="font-semibold text-black tabular-nums">{app.phone}</span>
                    {app.email && <span className="break-all">{app.email}</span>}
                    {(app.city || app.state) && <span>{[app.city, app.state].filter(Boolean).join(', ')}</span>}
                  </div>
                  {app.experience && (
                    <p className="text-xs text-black">
                      <strong>Experience:</strong> {app.experience}
                    </p>
                  )}
                  {app.message && <p className="text-xs text-[#4B5563]">{app.message}</p>}
                </div>

                <select
                  aria-label={`Update status for ${app.name}`}
                  value={app.status || 'new'}
                  onChange={(e) => handleUpdateAppStatus(app.id, e.target.value)}
                  className="min-h-[44px] bg-white border border-black px-3 py-2 text-xs font-semibold shrink-0"
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            ))
          )}
        </div>
      )}

      {isModalOpen && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border-2 border-black max-w-lg w-full max-h-[92dvh] overflow-y-auto p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <h2 className="text-lg font-bold">{editingId ? 'Edit Counsellor' : 'Add Counsellor'}</h2>
              <button type="button" onClick={() => setIsModalOpen(false)} aria-label="Close" className="min-h-[44px] min-w-[44px] border border-[#E5E7EB] flex items-center justify-center">
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={handleSave} className="flex flex-col gap-4 text-xs">
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold uppercase">Full Name *</label>
                <input
                  type="text"
                  required
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  className="min-h-[44px] border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:border-black"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold uppercase">City</label>
                  <input type="text" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="min-h-[44px] border border-[#E5E7EB] px-3 py-2 text-sm" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold uppercase">State</label>
                  <input type="text" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="min-h-[44px] border border-[#E5E7EB] px-3 py-2 text-sm" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold uppercase">Years Experience</label>
                  <input type="number" min={0} value={form.years_experience} onChange={(e) => setForm({ ...form, years_experience: e.target.value })} className="min-h-[44px] border border-[#E5E7EB] px-3 py-2 text-sm tabular-nums" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold uppercase">Successful Admissions</label>
                  <input type="number" min={0} value={form.successful_admissions} onChange={(e) => setForm({ ...form, successful_admissions: e.target.value })} className="min-h-[44px] border border-[#E5E7EB] px-3 py-2 text-sm tabular-nums" />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-semibold uppercase">Photo (Bucket: website-assets)</label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <label className="min-h-[44px] px-4 py-2 bg-[#F5F5F5] border border-black font-semibold flex items-center justify-center gap-2 cursor-pointer hover:bg-black hover:text-white">
                    <Upload className="w-4 h-4" aria-hidden="true" />
                    <span>{uploading ? 'Uploading...' : 'Upload Photo'}</span>
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhotoUpload} disabled={uploading} className="hidden" />
                  </label>
                  <input
                    type="text"
                    value={form.photo_url}
                    onChange={(e) => setForm({ ...form, photo_url: e.target.value })}
                    placeholder="Or paste photo URL"
                    className="flex-1 min-h-[44px] border border-[#E5E7EB] px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="inline-flex items-center gap-2 font-medium cursor-pointer">
                  <input type="checkbox" checked={form.is_verified} onChange={(e) => setForm({ ...form, is_verified: e.target.checked })} className="w-4 h-4 accent-[#DC2626]" />
                  <span>Verified Badge</span>
                </label>
                <label className="inline-flex items-center gap-2 font-medium cursor-pointer">
                  <input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} className="w-4 h-4 accent-black" />
                  <span>Published</span>
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E7EB]">
                <button type="button" onClick={() => setIsModalOpen(false)} className="button button--outline text-xs min-h-[44px]">Cancel</button>
                <button type="submit" className="button text-xs min-h-[44px]">Save Counsellor</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
