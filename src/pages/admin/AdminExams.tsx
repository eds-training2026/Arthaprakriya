import React, { useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, Check, RefreshCw, AlertCircle, X } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';

const EMPTY_UPDATE = {
  title: '',
  kind: 'admission_alert' as 'result' | 'admission_alert' | 'mock_session',
  body: '',
  link: '',
  event_date: '',
  is_published: true,
};

const EMPTY_EXAM = {
  name: '',
  category: 'Engineering',
  exam_date: '',
  description: '',
};

export const AdminExams: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'updates' | 'directory'>('updates');
  const [updates, setUpdates] = useState<any[]>([]);
  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [editingUpdateId, setEditingUpdateId] = useState<string | null>(null);
  const [updateForm, setUpdateForm] = useState({ ...EMPTY_UPDATE });

  const [isExamModalOpen, setIsExamModalOpen] = useState(false);
  const [editingExamId, setEditingExamId] = useState<string | null>(null);
  const [examForm, setExamForm] = useState({ ...EMPTY_EXAM });

  useEffect(() => {
    fetchAll();
  }, []);

  async function fetchAll() {
    try {
      setLoading(true);
      setError(null);
      const [updRes, dirRes] = await Promise.all([
        supabase.from('exam_updates').select('*').order('created_at', { ascending: false }),
        supabase.from('entrance_exams').select('*').order('name', { ascending: true }),
      ]);
      if (updRes.error) throw updRes.error;
      setUpdates(updRes.data || []);
      setExams(dirRes.data || []);
    } catch (err: any) {
      setError(err.message || 'Could not load exams data.');
    } finally {
      setLoading(false);
    }
  }

  const openAddUpdate = () => {
    setEditingUpdateId(null);
    setUpdateForm({ ...EMPTY_UPDATE });
    setIsUpdateModalOpen(true);
  };

  const openEditUpdate = (row: any) => {
    setEditingUpdateId(row.id);
    setUpdateForm({
      title: row.title || '',
      kind: row.kind || 'admission_alert',
      body: row.body || '',
      link: row.link || '',
      event_date: row.event_date ? new Date(row.event_date).toISOString().slice(0, 16) : '',
      is_published: row.is_published ?? true,
    });
    setIsUpdateModalOpen(true);
  };

  const handleSaveUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!updateForm.title.trim()) {
      setError('Update title is required.');
      return;
    }
    try {
      setError(null);
      const payload = {
        title: updateForm.title.trim(),
        kind: updateForm.kind,
        body: updateForm.body.trim() || null,
        link: updateForm.link.trim() || null,
        event_date: updateForm.event_date ? new Date(updateForm.event_date).toISOString() : null,
        is_published: updateForm.is_published,
      };
      if (editingUpdateId) {
        const { error: err } = await supabase.from('exam_updates').update(payload).eq('id', editingUpdateId);
        if (err) throw err;
        setSuccessMsg('Exam update saved!');
      } else {
        const { error: err } = await supabase.from('exam_updates').insert([payload]);
        if (err) throw err;
        setSuccessMsg('Exam update created!');
      }
      setIsUpdateModalOpen(false);
      fetchAll();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to save exam update.');
    }
  };

  const handleToggleUpdatePublish = async (id: string, current: boolean) => {
    try {
      const { error: err } = await supabase.from('exam_updates').update({ is_published: !current }).eq('id', id);
      if (err) throw err;
      setUpdates(updates.map((u) => (u.id === id ? { ...u, is_published: !current } : u)));
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDeleteUpdate = async (id: string) => {
    try {
      const { error: err } = await supabase.from('exam_updates').delete().eq('id', id);
      if (err) throw err;
      setConfirmDeleteId(null);
      setSuccessMsg('Exam update deleted.');
      fetchAll();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const openAddExam = () => {
    setEditingExamId(null);
    setExamForm({ ...EMPTY_EXAM });
    setIsExamModalOpen(true);
  };

  const openEditExam = (row: any) => {
    setEditingExamId(row.id);
    setExamForm({
      name: row.name || row.title || '',
      category: row.category || 'Engineering',
      exam_date: row.exam_date || '',
      description: row.description || '',
    });
    setIsExamModalOpen(true);
  };

  const handleSaveExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!examForm.name.trim()) {
      setError('Exam name is required.');
      return;
    }
    try {
      setError(null);
      const payload = {
        name: examForm.name.trim(),
        category: examForm.category.trim() || 'Engineering',
        exam_date: examForm.exam_date.trim() || null,
        description: examForm.description.trim() || null,
      };
      if (editingExamId) {
        const { error: err } = await supabase.from('entrance_exams').update(payload).eq('id', editingExamId);
        if (err) throw err;
        setSuccessMsg('Entrance exam updated!');
      } else {
        const { error: err } = await supabase.from('entrance_exams').insert([payload]);
        if (err) throw err;
        setSuccessMsg('Entrance exam added!');
      }
      setIsExamModalOpen(false);
      fetchAll();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to save entrance exam.');
    }
  };

  const handleDeleteExam = async (id: string) => {
    try {
      const { error: err } = await supabase.from('entrance_exams').delete().eq('id', id);
      if (err) throw err;
      setConfirmDeleteId(null);
      setSuccessMsg('Entrance exam deleted.');
      fetchAll();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const formatKind = (k: string) =>
    k === 'result' ? 'Result' : k === 'mock_session' ? 'Mock GD/PI' : 'Admission Alert';

  return (
    <div className="flex flex-col gap-8">
      <div className="border-b border-[#E5E7EB] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <span className="eyebrow text-xs uppercase tracking-[0.12em]">Admissions Calendar</span>
          <h1 className="text-2xl sm:text-3xl font-bold text-black tracking-tight mt-1">Exams &amp; Updates</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="grid grid-cols-2 border border-black bg-white">
            <button
              type="button"
              onClick={() => setActiveTab('updates')}
              className={`min-h-[44px] px-4 py-2 text-xs font-semibold tabular-nums ${
                activeTab === 'updates' ? 'bg-black text-white' : 'bg-white text-black hover:bg-[#F5F5F5]'
              }`}
            >
              Updates ({updates.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('directory')}
              className={`min-h-[44px] px-4 py-2 text-xs font-semibold border-l border-black tabular-nums ${
                activeTab === 'directory' ? 'bg-black text-white' : 'bg-white text-black hover:bg-[#F5F5F5]'
              }`}
            >
              Exams Info ({exams.length})
            </button>
          </div>

          <button
            type="button"
            onClick={activeTab === 'updates' ? openAddUpdate : openAddExam}
            className="button min-h-[44px] text-xs"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{activeTab === 'updates' ? 'Add Exam Update' : 'Add Entrance Exam'}</span>
          </button>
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
          <span className="text-xs text-[#4B5563]">Loading exam data...</span>
        </div>
      ) : activeTab === 'updates' ? (
        <div className="bg-white border border-[#E5E7EB]">
          <div className="md:hidden divide-y divide-[#E5E7EB]">
            {updates.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#4B5563]">No exam updates yet.</div>
            ) : (
              updates.map((u) => (
                <div key={u.id} className="p-4 flex flex-col gap-3">
                  <div>
                    <span className="eyebrow text-[11px] uppercase">{formatKind(u.kind)}</span>
                    <h2 className="text-sm font-bold text-black">{u.title}</h2>
                    {u.event_date && (
                      <span className="text-xs text-[#4B5563] tabular-nums">
                        {new Date(u.event_date).toLocaleString()}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E5E7EB]">
                    <button
                      type="button"
                      onClick={() => handleToggleUpdatePublish(u.id, u.is_published)}
                      className={`min-h-[44px] px-3 py-2 text-[11px] font-semibold uppercase border ${
                        u.is_published ? 'bg-black text-white border-black' : 'bg-white text-[#4B5563] border-[#E5E7EB]'
                      }`}
                    >
                      {u.is_published ? 'Published' : 'Draft'}
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button type="button" onClick={() => openEditUpdate(u)} aria-label={`Edit ${u.title}`} className="min-h-[44px] min-w-[44px] p-2 border border-[#E5E7EB] flex items-center justify-center">
                        <Edit3 className="w-4 h-4" aria-hidden="true" />
                      </button>
                      {confirmDeleteId === u.id ? (
                        <div className="flex gap-1">
                          <button type="button" onClick={() => handleDeleteUpdate(u.id)} className="min-h-[44px] px-3 bg-[#DC2626] text-white text-xs font-semibold">Confirm</button>
                          <button type="button" onClick={() => setConfirmDeleteId(null)} className="min-h-[44px] px-3 border border-[#E5E7EB] text-xs">Cancel</button>
                        </div>
                      ) : (
                        <button type="button" onClick={() => setConfirmDeleteId(u.id)} aria-label={`Delete ${u.title}`} className="min-h-[44px] min-w-[44px] p-2 border border-[#E5E7EB] flex items-center justify-center hover:bg-[#DC2626] hover:text-white">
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
                  <th className="px-5 py-4">Type</th>
                  <th className="px-5 py-4">Title</th>
                  <th className="px-5 py-4">Event Date</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {updates.length === 0 ? (
                  <tr><td colSpan={5} className="px-6 py-12 text-center text-[#4B5563]">No exam updates yet.</td></tr>
                ) : (
                  updates.map((u) => (
                    <tr key={u.id} className="hover:bg-[#F5F5F5]">
                      <td className="px-5 py-4 font-semibold text-[#DC2626] uppercase">{formatKind(u.kind)}</td>
                      <td className="px-5 py-4 font-bold text-black">{u.title}</td>
                      <td className="px-5 py-4 text-[#4B5563] tabular-nums">
                        {u.event_date ? new Date(u.event_date).toLocaleString() : '—'}
                      </td>
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => handleToggleUpdatePublish(u.id, u.is_published)}
                          className={`px-3 py-1 text-[11px] font-semibold uppercase border ${
                            u.is_published ? 'bg-black text-white border-black' : 'bg-white text-[#4B5563] border-[#E5E7EB]'
                          }`}
                        >
                          {u.is_published ? 'Published' : 'Draft'}
                        </button>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button type="button" onClick={() => openEditUpdate(u)} aria-label={`Edit ${u.title}`} className="p-2 border border-[#E5E7EB] bg-white hover:bg-black hover:text-white">
                            <Edit3 className="w-4 h-4" aria-hidden="true" />
                          </button>
                          {confirmDeleteId === u.id ? (
                            <div className="flex gap-1">
                              <button type="button" onClick={() => handleDeleteUpdate(u.id)} className="px-2.5 py-1.5 bg-[#DC2626] text-white font-semibold">Confirm</button>
                              <button type="button" onClick={() => setConfirmDeleteId(null)} className="px-2.5 py-1.5 border border-[#E5E7EB] bg-white">Cancel</button>
                            </div>
                          ) : (
                            <button type="button" onClick={() => setConfirmDeleteId(u.id)} aria-label={`Delete ${u.title}`} className="p-2 border border-[#E5E7EB] bg-white hover:bg-[#DC2626] hover:text-white">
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
        <div className="bg-white border border-[#E5E7EB]">
          <div className="divide-y divide-[#E5E7EB]">
            {exams.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#4B5563]">No entrance exams in directory yet.</div>
            ) : (
              exams.map((ex) => (
                <div key={ex.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="eyebrow text-[11px] uppercase">{ex.category}</span>
                    <h2 className="text-sm font-bold text-black">{ex.name || ex.title}</h2>
                    {ex.description && <p className="text-[#4B5563] mt-1">{ex.description}</p>}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button type="button" onClick={() => openEditExam(ex)} aria-label={`Edit ${ex.name}`} className="min-h-[40px] min-w-[40px] p-2 border border-[#E5E7EB] flex items-center justify-center hover:bg-black hover:text-white">
                      <Edit3 className="w-4 h-4" aria-hidden="true" />
                    </button>
                    {confirmDeleteId === ex.id ? (
                      <div className="flex gap-1">
                        <button type="button" onClick={() => handleDeleteExam(ex.id)} className="min-h-[40px] px-3 bg-[#DC2626] text-white font-semibold">Confirm</button>
                        <button type="button" onClick={() => setConfirmDeleteId(null)} className="min-h-[40px] px-3 border border-[#E5E7EB]">Cancel</button>
                      </div>
                    ) : (
                      <button type="button" onClick={() => setConfirmDeleteId(ex.id)} aria-label={`Delete ${ex.name}`} className="min-h-[40px] min-w-[40px] p-2 border border-[#E5E7EB] flex items-center justify-center hover:bg-[#DC2626] hover:text-white">
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {isUpdateModalOpen && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border-2 border-black max-w-lg w-full p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <h2 className="text-lg font-bold">{editingUpdateId ? 'Edit Exam Update' : 'Add Exam Update'}</h2>
              <button type="button" onClick={() => setIsUpdateModalOpen(false)} aria-label="Close" className="min-h-[44px] min-w-[44px] border border-[#E5E7EB] flex items-center justify-center">
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={handleSaveUpdate} className="flex flex-col gap-4 text-xs">
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold uppercase">Kind *</label>
                <select
                  value={updateForm.kind}
                  onChange={(e) => setUpdateForm({ ...updateForm, kind: e.target.value as any })}
                  className="min-h-[44px] border border-[#E5E7EB] px-3 py-2 text-sm"
                >
                  <option value="admission_alert">Admission Alert</option>
                  <option value="result">Exam Result</option>
                  <option value="mock_session">Mock GD / PI Session</option>
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold uppercase">Title *</label>
                <input
                  type="text"
                  required
                  value={updateForm.title}
                  onChange={(e) => setUpdateForm({ ...updateForm, title: e.target.value })}
                  className="min-h-[44px] border border-[#E5E7EB] px-3 py-2 text-sm"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold uppercase">Event Date &amp; Time (For Mock Sessions / Deadlines)</label>
                <input
                  type="datetime-local"
                  value={updateForm.event_date}
                  onChange={(e) => setUpdateForm({ ...updateForm, event_date: e.target.value })}
                  className="min-h-[44px] border border-[#E5E7EB] px-3 py-2 text-sm"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold uppercase">External Link (Optional)</label>
                <input
                  type="url"
                  value={updateForm.link}
                  onChange={(e) => setUpdateForm({ ...updateForm, link: e.target.value })}
                  placeholder="https://..."
                  className="min-h-[44px] border border-[#E5E7EB] px-3 py-2 text-sm"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold uppercase">Details / Body</label>
                <textarea
                  rows={3}
                  value={updateForm.body}
                  onChange={(e) => setUpdateForm({ ...updateForm, body: e.target.value })}
                  className="border border-[#E5E7EB] p-3 text-sm"
                />
              </div>
              <label className="inline-flex items-center gap-2 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={updateForm.is_published}
                  onChange={(e) => setUpdateForm({ ...updateForm, is_published: e.target.checked })}
                  className="w-4 h-4 accent-black"
                />
                <span>Published</span>
              </label>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E7EB]">
                <button type="button" onClick={() => setIsUpdateModalOpen(false)} className="button button--outline text-xs min-h-[44px]">Cancel</button>
                <button type="submit" className="button text-xs min-h-[44px]">Save Update</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isExamModalOpen && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border-2 border-black max-w-lg w-full p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <h2 className="text-lg font-bold">{editingExamId ? 'Edit Entrance Exam' : 'Add Entrance Exam'}</h2>
              <button type="button" onClick={() => setIsExamModalOpen(false)} aria-label="Close" className="min-h-[44px] min-w-[44px] border border-[#E5E7EB] flex items-center justify-center">
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={handleSaveExam} className="flex flex-col gap-4 text-xs">
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold uppercase">Exam Name *</label>
                <input
                  type="text"
                  required
                  value={examForm.name}
                  onChange={(e) => setExamForm({ ...examForm, name: e.target.value })}
                  className="min-h-[44px] border border-[#E5E7EB] px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold uppercase">Category</label>
                  <input
                    type="text"
                    value={examForm.category}
                    onChange={(e) => setExamForm({ ...examForm, category: e.target.value })}
                    className="min-h-[44px] border border-[#E5E7EB] px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold uppercase">Exam Window</label>
                  <input
                    type="text"
                    value={examForm.exam_date}
                    onChange={(e) => setExamForm({ ...examForm, exam_date: e.target.value })}
                    placeholder="e.g., January & April"
                    className="min-h-[44px] border border-[#E5E7EB] px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold uppercase">Description</label>
                <textarea
                  rows={3}
                  value={examForm.description}
                  onChange={(e) => setExamForm({ ...examForm, description: e.target.value })}
                  className="border border-[#E5E7EB] p-3 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E7EB]">
                <button type="button" onClick={() => setIsExamModalOpen(false)} className="button button--outline text-xs min-h-[44px]">Cancel</button>
                <button type="submit" className="button text-xs min-h-[44px]">Save Exam</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
