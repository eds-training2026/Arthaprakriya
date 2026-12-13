import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Check, RefreshCw, AlertCircle, X } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../context/AuthContext';

export const AdminNotifications: React.FC = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [isPublished, setIsPublished] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  async function fetchNotifications() {
    try {
      setLoading(true);
      setError(null);
      const { data, error } = await supabase.from('notifications').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      setNotifications(data || []);
    } catch (err: any) {
      setError(err?.message || 'Failed to load notifications.');
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      setError('Title and message are required');
      return;
    }

    try {
      setError(null);
      const { error } = await supabase.from('notifications').insert([
        {
          title: title.trim(),
          body: message.trim(),
          is_published: isPublished,
          created_by: user?.id ?? null,
        },
      ]);

      if (error) throw error;
      setSuccessMsg('Notification published successfully!');
      setIsModalOpen(false);
      setTitle('');
      setMessage('');
      fetchNotifications();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to create notification');
    }
  };

  const handleTogglePublish = async (id: string, currentStatus: boolean) => {
    try {
      setError(null);
      const { error } = await supabase.from('notifications').update({ is_published: !currentStatus }).eq('id', id);
      if (error) throw error;
      setNotifications(notifications.map((n) => (n.id === id ? { ...n, is_published: !currentStatus } : n)));
    } catch (err: any) {
      setError('Failed to update status: ' + err.message);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      setError(null);
      const { error } = await supabase.from('notifications').delete().eq('id', id);
      if (error) throw error;
      setConfirmDeleteId(null);
      setNotifications(notifications.filter((n) => n.id !== id));
      setSuccessMsg('Notification deleted');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError('Failed to delete: ' + err.message);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="border-b border-[#E5E7EB] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <span className="eyebrow text-xs uppercase tracking-[0.12em]">Broadcasts</span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#000000] tracking-tight mt-1 break-words">System Notifications</h1>
        </div>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="button min-h-[44px] text-xs flex items-center justify-center gap-2 w-full sm:w-auto"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Create Notification</span>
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

      <div className="bg-[#FFFFFF] border border-[#E5E7EB]">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <RefreshCw className="w-6 h-6 text-[#000000] animate-spin" aria-hidden="true" />
            <p className="text-xs text-[#4B5563]">Loading notifications...</p>
          </div>
        ) : (
          <>
            {/* Mobile Stacked Cards */}
            <div className="md:hidden divide-y divide-[#E5E7EB]">
              {notifications.length === 0 ? (
                <div className="px-4 py-12 text-center text-xs text-[#4B5563]">
                  No notifications found.
                </div>
              ) : (
                notifications.map((n) => (
                  <div key={n.id} className="p-4 flex flex-col gap-3 min-w-0">
                    <div className="flex flex-col gap-1 min-w-0">
                      <h2 className="font-semibold text-sm text-[#000000] break-words">{n.title}</h2>
                      <p className="text-xs text-[#4B5563] leading-relaxed break-words">
                        {n.body || n.message}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E5E7EB]">
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(n.id, n.is_published)}
                        className={`min-h-[44px] px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] border transition-colors ${
                          n.is_published !== false
                            ? 'bg-[#000000] text-[#FFFFFF] border-[#000000] hover:bg-[#DC2626] hover:border-[#DC2626]'
                            : 'bg-[#FFFFFF] text-[#4B5563] border-[#E5E7EB] hover:border-[#000000] hover:text-[#000000]'
                        }`}
                      >
                        {n.is_published !== false ? 'Published' : 'Draft'}
                      </button>

                      {confirmDeleteId === n.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDelete(n.id)}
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
                          onClick={() => setConfirmDeleteId(n.id)}
                          aria-label={`Delete notification ${n.title}`}
                          className="min-h-[44px] min-w-[44px] p-2 border border-[#E5E7EB] bg-[#FFFFFF] text-[#000000] hover:bg-[#DC2626] hover:border-[#DC2626] hover:text-[#FFFFFF] transition-colors inline-flex items-center justify-center"
                          title="Delete Notification"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      )}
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
                    <th className="px-6 py-4">Title</th>
                    <th className="px-6 py-4">Message</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {notifications.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-[#4B5563]">
                        No notifications found.
                      </td>
                    </tr>
                  ) : (
                    notifications.map((n) => (
                      <tr key={n.id} className="hover:bg-[#F5F5F5] transition-colors">
                        <td className="px-6 py-4 font-semibold text-[#000000]">{n.title}</td>
                        <td className="px-6 py-4 text-[#4B5563] truncate max-w-md">{n.body || n.message}</td>
                        <td className="px-6 py-4">
                          <button
                            type="button"
                            onClick={() => handleTogglePublish(n.id, n.is_published)}
                            className={`px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] border transition-colors ${
                              n.is_published !== false
                                ? 'bg-[#000000] text-[#FFFFFF] border-[#000000] hover:bg-[#DC2626] hover:border-[#DC2626]'
                                : 'bg-[#FFFFFF] text-[#4B5563] border-[#E5E7EB] hover:border-[#000000] hover:text-[#000000]'
                            }`}
                          >
                            {n.is_published !== false ? 'Published' : 'Draft'}
                          </button>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {confirmDeleteId === n.id ? (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleDelete(n.id)}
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
                                onClick={() => setConfirmDeleteId(n.id)}
                                aria-label={`Delete notification ${n.title}`}
                                className="min-h-[36px] min-w-[36px] p-2 border border-[#E5E7EB] bg-[#FFFFFF] text-[#000000] hover:bg-[#DC2626] hover:border-[#DC2626] hover:text-[#FFFFFF] transition-colors inline-flex items-center justify-center"
                                title="Delete Notification"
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

      {/* Create Modal */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="notif-modal-title"
          className="fixed inset-0 z-50 bg-black/75 flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto"
        >
          <div className="bg-[#FFFFFF] border-2 border-[#000000] max-w-lg w-full max-h-[92dvh] overflow-y-auto p-5 sm:p-8 flex flex-col gap-5 sm:gap-6 my-auto">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
              <h2 id="notif-modal-title" className="text-base font-bold text-[#000000]">
                Create System Notification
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

            <form onSubmit={handleCreate} className="flex flex-col gap-4 text-xs">
              <div className="flex flex-col gap-1.5">
                <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Notification headline"
                  className="min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[#000000] font-semibold uppercase tracking-[0.08em]">Message *</label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Notification body content..."
                  className="bg-[#FFFFFF] border border-[#E5E7EB] p-3 text-sm text-[#000000] focus:outline-none focus:border-[#000000]"
                />
              </div>

              <div className="flex items-center gap-2.5 pt-2">
                <input
                  type="checkbox"
                  id="pub_notif"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="w-4 h-4 accent-[#000000]"
                />
                <label htmlFor="pub_notif" className="text-[#000000] text-xs font-medium">
                  Publish immediately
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
                  Publish Notification
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
