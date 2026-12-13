import React, { useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, Check, RefreshCw, AlertCircle, X } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';

const EMPTY_FORM = {
  name: '',
  category: 'Engineering & Technology',
  level: 'Undergraduate',
  description: '',
  sort_order: '0',
  is_published: true,
};

export const AdminPrograms: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });

  useEffect(() => {
    fetchItems();
  }, []);

  async function fetchItems() {
    try {
      setLoading(true);
      setError(null);
      const { data, error } = await supabase
        .from('programs')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('name', { ascending: true });
      if (error) throw error;
      setItems(data || []);
    } catch (err: any) {
      setError(err.message || 'Could not load degree programs.');
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  const handleOpenAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (row: any) => {
    setEditingId(row.id);
    setForm({
      name: row.name || '',
      category: row.category || 'Engineering & Technology',
      level: row.level || 'Undergraduate',
      description: row.description || '',
      sort_order: String(row.sort_order ?? 0),
      is_published: row.is_published ?? true,
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.category.trim()) {
      setError('Program name and category are required.');
      return;
    }

    try {
      setError(null);
      const payload = {
        name: form.name.trim(),
        category: form.category.trim(),
        level: form.level.trim() || null,
        description: form.description.trim() || null,
        sort_order: parseInt(form.sort_order, 10) || 0,
        is_published: form.is_published,
      };

      if (editingId) {
        const { error: err } = await supabase.from('programs').update(payload).eq('id', editingId);
        if (err) throw err;
        setSuccessMsg('Program updated!');
      } else {
        const { error: err } = await supabase.from('programs').insert([payload]);
        if (err) throw err;
        setSuccessMsg('Program added!');
      }
      setIsModalOpen(false);
      fetchItems();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to save program.');
    }
  };

  const handleTogglePublish = async (id: string, current: boolean) => {
    try {
      const { error: err } = await supabase.from('programs').update({ is_published: !current }).eq('id', id);
      if (err) throw err;
      setItems(items.map((i) => (i.id === id ? { ...i, is_published: !current } : i)));
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error: err } = await supabase.from('programs').delete().eq('id', id);
      if (err) throw err;
      setConfirmDeleteId(null);
      setSuccessMsg('Program deleted.');
      fetchItems();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="border-b border-[#E5E7EB] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <span className="eyebrow text-xs uppercase tracking-[0.12em]">Degree Catalog</span>
          <h1 className="text-2xl sm:text-3xl font-bold text-black tracking-tight mt-1">
            Manage Degree Programs
          </h1>
          <p className="text-xs text-[#4B5563] mt-1">
            Degree tracks (B.Tech, MBA, MBBS, etc.) linked to colleges. Separate from Online Institute courses.
          </p>
        </div>
        <button type="button" onClick={handleOpenAdd} className="button min-h-[44px] text-xs w-full sm:w-auto">
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Program</span>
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
            <span className="text-xs text-[#4B5563]">Loading programs...</span>
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-[#E5E7EB]">
              {items.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#4B5563]">No degree programs found.</div>
              ) : (
                items.map((p) => (
                  <div key={p.id} className="p-4 flex flex-col gap-3">
                    <div>
                      <span className="eyebrow text-[11px] uppercase">{p.category}</span>
                      <h2 className="text-sm font-bold text-black">{p.name}</h2>
                      <span className="text-xs text-[#4B5563]">{p.level || '—'} · Order {p.sort_order}</span>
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
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(p)}
                          aria-label={`Edit ${p.name}`}
                          className="min-h-[44px] min-w-[44px] p-2 border border-[#E5E7EB] flex items-center justify-center"
                        >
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
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(p.id)}
                            aria-label={`Delete ${p.name}`}
                            className="min-h-[44px] min-w-[44px] p-2 border border-[#E5E7EB] flex items-center justify-center hover:bg-[#DC2626] hover:text-white"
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
                  <tr className="bg-[#F5F5F5] border-b border-[#E5E7EB] text-[11px] uppercase tracking-wider font-semibold">
                    <th className="px-5 py-4">Order</th>
                    <th className="px-5 py-4">Program Name</th>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Level</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-[#4B5563]">
                        No programs found.
                      </td>
                    </tr>
                  ) : (
                    items.map((p) => (
                      <tr key={p.id} className="hover:bg-[#F5F5F5]">
                        <td className="px-5 py-4 tabular-nums">{p.sort_order}</td>
                        <td className="px-5 py-4 font-bold text-black">{p.name}</td>
                        <td className="px-5 py-4 text-[#4B5563]">{p.category}</td>
                        <td className="px-5 py-4 text-[#4B5563]">{p.level || '—'}</td>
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
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(p)}
                              aria-label={`Edit ${p.name}`}
                              className="p-2 border border-[#E5E7EB] bg-white hover:bg-black hover:text-white"
                            >
                              <Edit3 className="w-4 h-4" aria-hidden="true" />
                            </button>
                            {confirmDeleteId === p.id ? (
                              <div className="flex gap-1">
                                <button type="button" onClick={() => handleDelete(p.id)} className="px-2.5 py-1.5 bg-[#DC2626] text-white font-semibold">
                                  Confirm
                                </button>
                                <button type="button" onClick={() => setConfirmDeleteId(null)} className="px-2.5 py-1.5 border border-[#E5E7EB] bg-white">
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(p.id)}
                                aria-label={`Delete ${p.name}`}
                                className="p-2 border border-[#E5E7EB] bg-white hover:bg-[#DC2626] hover:text-white"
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

      {isModalOpen && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border-2 border-black max-w-lg w-full p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <h2 className="text-lg font-bold">{editingId ? 'Edit Program' : 'Add Program'}</h2>
              <button type="button" onClick={() => setIsModalOpen(false)} aria-label="Close" className="min-h-[44px] min-w-[44px] border border-[#E5E7EB] flex items-center justify-center">
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={handleSave} className="flex flex-col gap-4 text-xs">
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold uppercase">Program Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., B.Tech, MBA, MBBS"
                  className="min-h-[44px] border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:border-black"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold uppercase">Category *</label>
                  <input
                    type="text"
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="Engineering & Technology"
                    className="min-h-[44px] border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:border-black"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold uppercase">Level</label>
                  <select
                    value={form.level}
                    onChange={(e) => setForm({ ...form, level: e.target.value })}
                    className="min-h-[44px] border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:border-black"
                  >
                    <option value="Undergraduate">Undergraduate</option>
                    <option value="Postgraduate">Postgraduate</option>
                    <option value="Diploma">Diploma</option>
                    <option value="Doctorate">Doctorate</option>
                  </select>
                </div>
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
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold uppercase">Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="border border-[#E5E7EB] p-3 text-sm focus:outline-none focus:border-black"
                />
              </div>
              <label className="inline-flex items-center gap-2 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                  className="w-4 h-4 accent-black"
                />
                <span>Published</span>
              </label>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E7EB]">
                <button type="button" onClick={() => setIsModalOpen(false)} className="button button--outline text-xs min-h-[44px]">
                  Cancel
                </button>
                <button type="submit" className="button text-xs min-h-[44px]">
                  Save Program
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
