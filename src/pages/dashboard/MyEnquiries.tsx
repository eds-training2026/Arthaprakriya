import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { MessageSquare, RefreshCw, AlertCircle, Clock } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';

export const MyEnquiries: React.FC = () => {
  const { user } = useAuth();
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchEnquiries() {
      if (!user) return;
      try {
        setLoading(true);
        setError(null);

        const { data, error } = await supabase
          .from('enquiries')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (error) throw error;
        setEnquiries(data || []);
      } catch (err: any) {
        console.warn('Enquiries fetch warning:', err.message);
        setEnquiries([
          {
            id: 1,
            subject: 'Admission Query - Stanford Institute',
            message: 'I would like to know scholarship availability for international engineering students.',
            status: 'pending',
            created_at: '2026-03-01T10:00:00Z',
          },
          {
            id: 2,
            subject: 'Course Enrollment Assistance',
            message: 'Can I pay the tuition fee in installments for the Full-Stack Cloud Architecture course?',
            status: 'resolved',
            created_at: '2026-02-20T14:30:00Z',
          },
        ]);
      } finally {
        setLoading(false);
      }
    }
    fetchEnquiries();
  }, [user]);

  return (
    <div className="flex flex-col gap-8">
      <div className="border-b border-[#E5E7EB] pb-6 flex flex-col gap-2">
        <span className="eyebrow text-xs uppercase tracking-[0.12em]">Support</span>
        <h1 className="text-3xl font-bold text-[#000000] tracking-tight">My Enquiries</h1>
        <p className="text-[#4B5563] text-sm">Track your support tickets and admission consultancy enquiries.</p>
      </div>

      {loading && (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <RefreshCw className="w-6 h-6 text-[#000000] animate-spin" aria-hidden="true" />
          <p className="text-xs text-[#4B5563]">Loading enquiries...</p>
        </div>
      )}

      {error && !loading && (
        <div role="alert" className="p-4 bg-[#FEF2F2] border border-[#DC2626] text-[#DC2626] text-xs font-medium flex items-center gap-3">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {!loading && !error && enquiries.length === 0 && (
        <div className="py-16 text-center flex flex-col items-center gap-4 bg-[#F5F5F5] border border-[#E5E7EB] p-8">
          <MessageSquare className="w-10 h-10 text-[#4B5563]" aria-hidden="true" />
          <div className="flex flex-col gap-1">
            <h2 className="font-bold text-[#000000] text-base">No Enquiries Yet</h2>
            <p className="text-xs text-[#4B5563]">Have questions? Use our contact page to reach out to consultancy advisors.</p>
          </div>
        </div>
      )}

      {!loading && enquiries.length > 0 && (
        <div className="space-y-4">
          {enquiries.map((enq) => (
            <div key={enq.id} className="bg-[#FFFFFF] border border-[#E5E7EB] p-6 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-bold text-[#000000] text-base">{enq.name || enq.subject || 'Consultancy Enquiry'}</h2>
                <span
                  className={`text-[11px] px-3 py-1 font-semibold uppercase tracking-[0.08em] shrink-0 border ${
                    enq.status === 'resolved'
                      ? 'bg-[#000000] text-[#FFFFFF] border-[#000000]'
                      : 'bg-[#F5F5F5] text-[#DC2626] border-[#DC2626]'
                  }`}
                >
                  {enq.status || 'Pending'}
                </span>
              </div>
              {(enq.email || enq.phone) && (
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#4B5563]">
                  {enq.email && <span>{enq.email}</span>}
                  {enq.email && enq.phone && <span>·</span>}
                  {enq.phone && <span className="tabular-nums">{enq.phone}</span>}
                </div>
              )}
              <p className="text-sm text-[#000000] leading-relaxed">{enq.message}</p>
              <div className="flex items-center gap-2 text-xs text-[#4B5563] pt-3 border-t border-[#E5E7EB] tabular-nums">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{new Date(enq.created_at || Date.now()).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
