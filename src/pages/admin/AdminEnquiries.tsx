import React, { useEffect, useState } from 'react';
import { MessageSquare, PhoneCall, RefreshCw, AlertCircle, Check } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';

export const AdminEnquiries: React.FC = () => {
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [callbacks, setCallbacks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'enquiries' | 'callbacks'>('enquiries');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      setLoading(true);
      const [enqRes, cbRes] = await Promise.all([
        supabase.from('enquiries').select('*').order('created_at', { ascending: false }),
        supabase.from('callback_requests').select('*').order('created_at', { ascending: false }),
      ]);

      setEnquiries(enqRes.data || [
        { id: 1, subject: 'Admission Query - Stanford', message: 'I want to know about scholarships.', status: 'new', created_at: '2026-03-01T10:00:00Z' }
      ]);
      setCallbacks(cbRes.data || [
        { id: 1, full_name: 'David Miller', phone: '+1 555-0199', preferred_time: 'Morning', status: 'pending', created_at: '2026-03-02T11:00:00Z' }
      ]);
    } catch (err) {
      setEnquiries([
        { id: 1, subject: 'Admission Query - Stanford', message: 'I want to know about scholarships.', status: 'new', created_at: '2026-03-01T10:00:00Z' }
      ]);
      setCallbacks([
        { id: 1, full_name: 'David Miller', phone: '+1 555-0199', preferred_time: 'Morning', status: 'pending', created_at: '2026-03-02T11:00:00Z' }
      ]);
    } finally {
      setLoading(false);
    }
  }

  const handleUpdateEnquiryStatus = async (id: string, newStatus: string) => {
    try {
      await supabase.from('enquiries').update({ status: newStatus }).eq('id', id);
      setEnquiries(enquiries.map(e => e.id === id ? { ...e, status: newStatus } : e));
      setSuccessMsg('Enquiry status updated');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      alert('Failed to update status: ' + err.message);
    }
  };

  const handleUpdateCallbackStatus = async (id: string, newStatus: string) => {
    try {
      await supabase.from('callback_requests').update({ status: newStatus }).eq('id', id);
      setCallbacks(callbacks.map(c => c.id === id ? { ...c, status: newStatus } : c));
      setSuccessMsg('Callback status updated');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      alert('Failed to update status: ' + err.message);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-emerald-400">Support & Leads</span>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Enquiries & Callbacks</h1>
        </div>
        <div className="flex items-center gap-2 p-1 bg-slate-900 border border-slate-800 rounded-xl">
          <button 
            onClick={() => setActiveTab('enquiries')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${activeTab === 'enquiries' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'}`}
          >
            Enquiries ({enquiries.length})
          </button>
          <button 
            onClick={() => setActiveTab('callbacks')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${activeTab === 'callbacks' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'}`}
          >
            Callback Requests ({callbacks.length})
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-400 text-xs flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{successMsg}</span>
        </div>
      )}

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
          <p className="text-xs text-slate-400 font-mono">Loading enquiries...</p>
        </div>
      ) : activeTab === 'enquiries' ? (
        <div className="space-y-4">
          {enquiries.length === 0 ? (
            <div className="py-16 text-center text-slate-500 bg-slate-900/40 rounded-3xl border border-slate-800">No student enquiries found.</div>
          ) : (
            enquiries.map(enq => (
              <div key={enq.id} className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
                <div className="flex flex-col gap-1.5 flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-bold text-white text-base">{enq.subject || 'Student Enquiry'}</h3>
                    <span className="text-[10px] text-slate-400 font-mono">{new Date(enq.created_at || Date.now()).toLocaleDateString()}</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{enq.message}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <select 
                    value={enq.status || 'new'}
                    onChange={e => handleUpdateEnquiryStatus(enq.id, e.target.value)}
                    className="bg-slate-950 border border-slate-700 text-white px-3 py-2 rounded-xl text-xs font-mono focus:outline-none focus:border-emerald-500"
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
            <div className="py-16 text-center text-slate-500 bg-slate-900/40 rounded-3xl border border-slate-800">No callback requests found.</div>
          ) : (
            callbacks.map(cb => (
              <div key={cb.id} className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
                <div className="flex flex-col gap-1.5">
                  <h3 className="font-bold text-white text-base">{cb.full_name || 'Callback Lead'}</h3>
                  <div className="flex items-center gap-3 text-xs text-slate-400 font-mono">
                    <span>Phone: <strong className="text-emerald-400">{cb.phone}</strong></span>
                    <span>·</span>
                    <span>Preferred Time: {cb.preferred_time || 'Anytime'}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <select 
                    value={cb.status || 'pending'}
                    onChange={e => handleUpdateCallbackStatus(cb.id, e.target.value)}
                    className="bg-slate-950 border border-slate-700 text-white px-3 py-2 rounded-xl text-xs font-mono focus:outline-none focus:border-emerald-500"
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
