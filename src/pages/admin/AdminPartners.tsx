import React, { useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, Check, RefreshCw, AlertCircle, Upload, X } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { uploadFileToSupabase } from '../../utils/storageUpload';

const EMPTY_FORM = {
  name: '',
  logo_url: '',
  website: '',
  sort_order: '0',
  is_published: true,
};

export const AdminPartners: React.FC = () => {
  const [partners, setPartners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });

  useEffect(() => {
    fetchPartners();
  }, []);

  async function fetchPartners() {
    try {
      setLoading(true);
      setError(null);
      const { data, error } = await supabase
        .from('partner_logos')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('name', { ascending: true });
      if (error) throw error;
      setPartners(data || []);
    } catch (err: any) {
      setError(err.message || 'Could not load partner logos.');
      setPartners([]);
    } finally {
      setLoading(false);
    }
  }

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      setError(null);
      const publicUrl = await uploadFileToSupabase(file, 'website-assets');
      setForm((prev) => ({ ...prev, logo_url: publicUrl }));
    } catch (err: any) {
      setError(err.message || 'Logo upload failed');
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
      name: row.name || '',
      logo_url: row.logo_url || '',
      website: row.website || '',
      sort_order: String(row.sort_order ?? 0),
      is_published: row.is_published ?? true,
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.logo_url.trim()) {
      setError('Partner name and logo URL are required.');
      return;
    }

    try {
      setError(null);
      const payload = {
        name: form.name.trim(),
        logo_url: form.logo_url.trim(),
        website: form.website.trim() || null,
        sort_order: parseInt(form.sort_order, 10) || 0,
        is_published: form.is_published,
      };

      if (editingId) {
        const { error: err } = await supabase.from('partner_logos').update(payload).eq('id', editingId);
        if (err) throw err;
        setSuccessMsg('Partner updated!');
      } else {
        const { error: err } = await supabase.from('partner_logos').insert([payload]);
        if (err) throw err;
        setSuccessMsg('Partner added!');
      }
      setIsModalOpen(false);
      fetchPartners();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to save partner.');
    }
  };

  const handleTogglePublish = async (id: string, current: boolean) => {
    try {
      const { error: err } = await supabase.from('partner_logos').update({ is_published: !current }).eq('id', id);
      if (err) throw err;
      setPartners(partners.map((p) => (p.id === id ? { ...p, is_published: !current } : p)));
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error: err } = await supabase.from('partner_logos').delete().eq('id', id);
      if (err) throw err;
      setConfirmDeleteId(null);
      setSuccessMsg('Partner logo deleted.');
      fetchPartners();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="border-b border-[#E5E7EB] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <span className="eyebrow text-xs uppercase tracking-[0.12em]">Homepage Strip</span>
          <h1 className="text-2xl sm:text-3xl font-bold text-black tracking-tight mt-1">
            Partner Colleges Logos
          </h1>
          <p className="text-xs text-[#4B5563] mt-1">
            Upload official institution logos to <code className="text-black font-semibold">website-assets</code> bucket.
          </p>
        </div>
        <button type="button" onClick={handleOpenAdd} className="button min-h-[44px] text-xs w-full sm:w-auto">
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Partner Logo</span>
        </button>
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

      <div className="bg-white border border-[#E5E7EB]">
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3">
            <RefreshCw className="w-6 h-6 animate-spin" aria-hidden="true" />
            <span className="text-xs text-[#4B5563]">Loading partner logos...</span>
          </div>
        ) : (
          <>
            <div className="md:hidden divide-y divide-[#E5E7EB]">
              {partners.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#4B5563]">No partner logos added yet.</div>
              ) : (
                partners.map((p) => (
                  <div key={p.id} className="p-4 flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                      <img src={p.logo_url} alt={p.name} referrerPolicy="no-referrer" className="h-12 w-auto max-w-[140px] object-contain bg-transparent mix-blend-multiply" />
                      <div className="min-w-0">
                        <h2 className="text-sm font-bold text-black truncate">{p.name}</h2>
                        <span className="text-xs text-[#4B5563] tabular-nums">Order {p.sort_order}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E5E7EB]">
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(p.id, p.is_published)}
                        className={`min-h-[44px] px-3 py-2 text-[11px] font-semibold uppercase border ${
                          p.is_published ? 'bg-black text-white border-black' : 'bg-white text-[#4B5563] border-[#E5E7EB]'
                        }`}
                      >
                        {p.is_published ? 'Published' : 'Draft'}
                      </button>
                      <div className="flex items-center gap-1.5">
                        <button type="button" onClick={() => handleOpenEdit(p)} aria-label={`Edit ${p.name}`} className="min-h-[44px] min-w-[44px] p-2 border border-[#E5E7EB] flex items-center justify-center">
                          <Edit3 className="w-4 h-4" aria-hidden="true" />
                        </button>
                        {confirmDeleteId === p.id ? (
                          <div className="flex gap-1">
                            <button type="button" onClick={() => handleDelete(p.id)} className="min-h-[44px] px-3 bg-[#DC2626] text-white text-xs font-semibold">
                              Confirm
                            </button>
                            <button type="button" onClick={() => setConfirmDeleteId(null)} className="min-h-[44px] px-3 border border-[#E5E7EB] text-xs">
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button type="button" onClick={() => setConfirmDeleteId(p.id)} aria-label={`Delete ${p.name}`} className="min-h-[44px] min-w-[44px] p-2 border border-[#E5E7EB] flex items-center justify-center hover:bg-[#DC2626] hover:text-white">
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
                    <th className="px-5 py-4">Order</th>
                    <th className="px-5 py-4">Logo</th>
                    <th className="px-5 py-4">Name</th>
                    <th className="px-5 py-4">Website</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {partners.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-[#4B5563]">No partner logos found.</td>
                    </tr>
                  ) : (
                    partners.map((p) => (
                      <tr key={p.id} className="hover:bg-[#F5F5F5]">
                        <td className="px-5 py-4 tabular-nums">{p.sort_order}</td>
                        <td className="px-5 py-4">
                          <img src={p.logo_url} alt={p.name} referrerPolicy="no-referrer" className="h-10 w-auto max-w-[150px] object-contain bg-transparent mix-blend-multiply" />
                        </td>
                        <td className="px-5 py-4 font-bold text-black">{p.name}</td>
                        <td className="px-5 py-4 text-[#4B5563] max-w-[200px] truncate">{p.website || '—'}</td>
                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() => handleTogglePublish(p.id, p.is_published)}
                            className={`px-3 py-1 text-[11px] font-semibold uppercase border ${
                              p.is_published ? 'bg-black text-white border-black' : 'bg-white text-[#4B5563] border-[#E5E7EB]'
                            }`}
                          >
                            {p.is_published ? 'Published' : 'Draft'}
                          </button>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button type="button" onClick={() => handleOpenEdit(p)} aria-label={`Edit ${p.name}`} className="p-2 border border-[#E5E7EB] bg-white hover:bg-black hover:text-white">
                              <Edit3 className="w-4 h-4" aria-hidden="true" />
                            </button>
                            {confirmDeleteId === p.id ? (
                              <div className="flex gap-1">
                                <button type="button" onClick={() => handleDelete(p.id)} className="px-2.5 py-1.5 bg-[#DC2626] text-white font-semibold">Confirm</button>
                                <button type="button" onClick={() => setConfirmDeleteId(null)} className="px-2.5 py-1.5 border border-[#E5E7EB] bg-white">Cancel</button>
                              </div>
                            ) : (
                              <button type="button" onClick={() => setConfirmDeleteId(p.id)} aria-label={`Delete ${p.name}`} className="p-2 border border-[#E5E7EB] bg-white hover:bg-[#DC2626] hover:text-white">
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

      {isModalOpen && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border-2 border-black max-w-lg w-full p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <h2 className="text-lg font-bold">{editingId ? 'Edit Partner Logo' : 'Add Partner Logo'}</h2>
              <button type="button" onClick={() => setIsModalOpen(false)} aria-label="Close" className="min-h-[44px] min-w-[44px] border border-[#E5E7EB] flex items-center justify-center">
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={handleSave} className="flex flex-col gap-4 text-xs">
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold uppercase">Partner Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="min-h-[44px] border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:border-black"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-semibold uppercase">Logo Image (website-assets) *</label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <label className="min-h-[44px] px-4 py-2 bg-[#F5F5F5] border border-black text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer hover:bg-black hover:text-white">
                    <Upload className="w-4 h-4" aria-hidden="true" />
                    <span>{uploading ? 'Uploading...' : 'Upload Logo'}</span>
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleUpload} disabled={uploading} className="hidden" />
                  </label>
                  <input
                    type="text"
                    required
                    value={form.logo_url}
                    onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
                    placeholder="Or paste logo URL"
                    className="flex-1 min-h-[44px] border border-[#E5E7EB] px-3 py-2 text-xs focus:outline-none focus:border-black"
                  />
                </div>
                {form.logo_url.trim() && (
                  <div className="mt-2 p-3 bg-white border border-[#E5E7EB] flex items-center justify-center">
                    <img
                      src={form.logo_url.trim()}
                      alt="Logo preview"
                      referrerPolicy="no-referrer"
                      className="h-16 w-auto max-w-full object-contain bg-transparent mix-blend-multiply"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold uppercase">Website URL</label>
                  <input
                    type="url"
                    value={form.website}
                    onChange={(e) => setForm({ ...form, website: e.target.value })}
                    placeholder="https://..."
                    className="min-h-[44px] border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:border-black"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold uppercase">Sort Order</label>
                  <input
                    type="number"
                    value={form.sort_order}
                    onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
                    className="min-h-[44px] border border-[#E5E7EB] px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-black"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                  className="w-4 h-4 accent-black"
                />
                <span>Published on public site</span>
              </label>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E7EB]">
                <button type="button" onClick={() => setIsModalOpen(false)} className="button button--outline text-xs min-h-[44px]">Cancel</button>
                <button type="submit" className="button text-xs min-h-[44px]">Save Partner</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
