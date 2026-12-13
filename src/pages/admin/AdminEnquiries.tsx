import React, { useEffect, useState } from 'react';
import { RefreshCw, AlertCircle, Check } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';

export const AdminEnquiries: React.FC = () => {
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [callbacks, setCallbacks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'enquiries' | 'callbacks'>('enquiries');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      setLoading(true);
      setError(null);
      const [enqRes, cbRes] = await Promise.all([
        supabase.from('enquiries').select('*').order('created_at', { ascending: false }),
        supabase.from('callback_requests').select('*').order('created_at', { ascending: false }),
      ]);

      if (enqRes.error) throw enqRes.error;
      if (cbRes.error) throw cbRes.error;

      setEnquiries(enqRes.data || []);
      setCallbacks(cbRes.data || []);
    } catch (err: any) {
      setError(err?.message || 'Failed to load enquiries and callbacks.');
      setEnquiries([]);
      setCallbacks([]);
    } finally {
      setLoading(false);
    }
  }

  const handleUpdateEnquiryStatus = async (id: string, newStatus: string) => {
    try {
      setError(null);
      const { error } = await supabase.from('enquiries').update({ status: newStatus }).eq('id', id);
      if (error) throw error;
      setEnquiries(enquiries.map((e) => (e.id === id ? { ...e, status: newStatus } : e)));
      setSuccessMsg('Enquiry status updated');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError('Failed to update status: ' + err.message);
    }
  };

  const handleUpdateCallbackStatus = async (id: string, newStatus: string) => {
    try {
      setError(null);
      const { error } = await supabase.from('callback_requests').update({ status: newStatus }).eq('id', id);
      if (error) throw error;
      setCallbacks(callbacks.map((c) => (c.id === id ? { ...c, status: newStatus } : c)));
      setSuccessMsg('Callback status updated');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError('Failed to update status: ' + err.message);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="border-b border-[#E5E7EB] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <span className="eyebrow text-xs uppercase tracking-[0.12em]">Support &amp; Leads</span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#000000] tracking-tight mt-1 break-words">Enquiries &amp; Callbacks</h1>
        </div>
        <div className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto border border-[#000000] bg-[#FFFFFF]">
          <button
            type="button"
            onClick={() => setActiveTab('enquiries')}
            className={`min-h-[44px] px-2.5 sm:px-4 py-2 text-xs font-semibold transition-colors tabular-nums text-center ${
              activeTab === 'enquiries'
                ? 'bg-[#000000] text-[#FFFFFF]'
                : 'bg-[#FFFFFF] text-[#000000] hover:bg-[#F5F5F5]'
            }`}
          >
            Enquiries ({enquiries.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('callbacks')}
            className={`min-h-[44px] px-2.5 sm:px-4 py-2 text-xs font-semibold border-l border-[#000000] transition-colors tabular-nums text-center ${
              activeTab === 'callbacks'
                ? 'bg-[#000000] text-[#FFFFFF]'
                : 'bg-[#FFFFFF] text-[#000000] hover:bg-[#F5F5F5]'
            }`}
          >
            Callbacks ({callbacks.length})
          </button>
        </div>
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

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <RefreshCw className="w-6 h-6 text-[#000000] animate-spin" aria-hidden="true" />
          <p className="text-xs text-[#4B5563]">Loading enquiries...</p>
        </div>
      ) : activeTab === 'enquiries' ? (
        <div className="space-y-4">
          {enquiries.length === 0 ? (
            <div className="py-16 text-center text-[#4B5563] bg-[#F5F5F5] border border-[#E5E7EB]">
              No enquiries found.
            </div>
          ) : (
            enquiries.map((enq) => (
              <div
                key={enq.id}
                className="bg-[#FFFFFF] border border-[#E5E7EB] p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 min-w-0"
              >
                <div className="flex flex-col gap-1.5 flex-1 min-w-0 w-full">
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    <h2 className="font-bold text-[#000000] text-base min-w-0 break-words">{enq.name || enq.subject || 'General Enquiry'}</h2>
                    {enq.source && (
                      <span className="px-2 py-0.5 bg-[#F5F5F5] border border-[#E5E7EB] text-[11px] font-semibold uppercase tracking-wider text-[#DC2626]">
                        {enq.source}
                      </span>
                    )}
                    <span className="text-xs text-[#4B5563] tabular-nums shrink-0">
                      {new Date(enq.created_at || Date.now()).toLocaleDateString()}
                    </span>
                  </div>
                  {(enq.email || enq.phone) && (
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs text-[#4B5563]">
                      {enq.email && <span className="break-all">{enq.email}</span>}
                      {enq.email && enq.phone && <span>·</span>}
                      {enq.phone && <span className="text-[#000000] font-semibold tabular-nums">{enq.phone}</span>}
                    </div>
                  )}
                  {(enq.city || enq.state || enq.qualification) && (
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B5563]">
                      {(enq.city || enq.state) && (
                        <span>
                          Location: <strong className="text-black">{[enq.city, enq.state].filter(Boolean).join(', ')}</strong>
                        </span>
                      )}
                      {enq.qualification && (
                        <span>
                          Qualification: <strong className="text-black">{enq.qualification}</strong>
                        </span>
                      )}
                    </div>
                  )}
                  <p className="text-sm text-[#000000] leading-relaxed break-words">{enq.message}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto">
                  <select
                    aria-label={`Update status for enquiry from ${enq.name || enq.subject || 'user'}`}
                    value={enq.status || 'new'}
                    onChange={(e) => handleUpdateEnquiryStatus(enq.id, e.target.value)}
                    className="min-h-[44px] w-full sm:w-auto bg-[#FFFFFF] border border-[#000000] text-[#000000] px-3 py-2 text-xs font-semibold focus:outline-none focus:border-[#DC2626]"
                  >
                    <option value="new">New</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {callbacks.length === 0 ? (
            <div className="py-16 text-center text-[#4B5563] bg-[#F5F5F5] border border-[#E5E7EB]">
              No callback requests found.
            </div>
          ) : (
            callbacks.map((cb) => (
              <div
                key={cb.id}
                className="bg-[#FFFFFF] border border-[#E5E7EB] p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 min-w-0"
              >
                <div className="flex flex-col gap-1.5 flex-1 min-w-0 w-full">
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    <h2 className="font-bold text-[#000000] text-base min-w-0 break-words">{cb.name || cb.full_name || 'Callback Lead'}</h2>
                    <span className="text-xs text-[#4B5563] tabular-nums shrink-0">
                      {new Date(cb.created_at || Date.now()).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs text-[#4B5563]">
                    <span>
                      Phone: <strong className="text-[#000000] tabular-nums">{cb.phone}</strong>
                    </span>
                    <span>·</span>
                    <span>Preferred Time: {cb.preferred_time || 'Anytime'}</span>
                  </div>
                  {cb.message && <p className="text-sm text-[#000000] leading-relaxed break-words">{cb.message}</p>}
                </div>
                <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto">
                  <select
                    aria-label={`Update status for callback from ${cb.name || cb.full_name || 'lead'}`}
                    value={cb.status || 'pending'}
                    onChange={(e) => handleUpdateCallbackStatus(cb.id, e.target.value)}
                    className="min-h-[44px] w-full sm:w-auto bg-[#FFFFFF] border border-[#000000] text-[#000000] px-3 py-2 text-xs font-semibold focus:outline-none focus:border-[#DC2626]"
                  >
                    <option value="pending">Pending</option>
                    <option value="called">Called</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
