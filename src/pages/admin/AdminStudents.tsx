import React, { useEffect, useState } from 'react';
import { RefreshCw, AlertCircle } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';

export const AdminStudents: React.FC = () => {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStudents() {
      try {
        setLoading(true);
        setError(null);
        const { data, error } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
        if (error) throw error;
        setStudents(data || []);
      } catch (err: any) {
        setError(err.message || 'Failed to load registered users.');
        setStudents([]);
      } finally {
        setLoading(false);
      }
    }
    fetchStudents();
  }, []);

  return (
    <div className="flex flex-col gap-8">
      <div className="border-b border-[#E5E7EB] pb-6">
        <span className="eyebrow text-xs uppercase tracking-[0.12em]">Directory</span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#000000] tracking-tight mt-1 break-words">Registered Users</h1>
      </div>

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
            <p className="text-xs text-[#4B5563]">Loading registered users...</p>
          </div>
        ) : (
          <>
            {/* Mobile Stacked Cards */}
            <div className="md:hidden divide-y divide-[#E5E7EB]">
              {students.length === 0 ? (
                <div className="px-4 py-12 text-center text-xs text-[#4B5563]">
                  No registered users found.
                </div>
              ) : (
                students.map((s) => (
                  <div key={s.id || s.email} className="p-4 flex flex-col gap-2.5 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-semibold text-sm text-[#000000] min-w-0 break-words">
                        {s.full_name || 'N/A'}
                      </h2>
                      <span className="text-[11px] text-[#4B5563] tabular-nums shrink-0">
                        {new Date(s.created_at || Date.now()).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs text-[#DC2626] font-medium break-all">
                      {s.email || 'user@example.com'}
                    </p>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 pt-2 border-t border-[#E5E7EB] text-xs">
                      <div className="min-w-0">
                        <span className="block text-[10px] uppercase tracking-[0.08em] text-[#4B5563]">Phone</span>
                        <span className="text-[#000000] tabular-nums break-words">{s.phone || 'N/A'}</span>
                      </div>
                      <div className="min-w-0">
                        <span className="block text-[10px] uppercase tracking-[0.08em] text-[#4B5563]">City</span>
                        <span className="text-[#4B5563] break-words">{s.city || 'N/A'}</span>
                      </div>
                      <div className="col-span-2 min-w-0">
                        <span className="block text-[10px] uppercase tracking-[0.08em] text-[#4B5563]">Interest</span>
                        <span className="text-[#000000] break-words">{s.interest || 'General'}</span>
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
                  <tr className="border-b border-[#E5E7EB] bg-[#F5F5F5] text-[#000000] uppercase tracking-[0.08em] text-[11px] font-semibold">
                    <th className="px-6 py-4">Full Name</th>
                    <th className="px-6 py-4">Email</th>
                    <th className="px-6 py-4">Phone</th>
                    <th className="px-6 py-4">City</th>
                    <th className="px-6 py-4">Interest</th>
                    <th className="px-6 py-4">Joined Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {students.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-[#4B5563]">
                        No registered users found.
                      </td>
                    </tr>
                  ) : (
                    students.map((s) => (
                      <tr key={s.id || s.email} className="hover:bg-[#F5F5F5] transition-colors">
                        <td className="px-6 py-4 font-semibold text-[#000000]">{s.full_name || 'N/A'}</td>
                        <td className="px-6 py-4 text-[#DC2626] font-medium">{s.email || 'user@example.com'}</td>
                        <td className="px-6 py-4 text-[#000000] tabular-nums">{s.phone || 'N/A'}</td>
                        <td className="px-6 py-4 text-[#4B5563]">{s.city || 'N/A'}</td>
                        <td className="px-6 py-4 text-[#000000]">{s.interest || 'General'}</td>
                        <td className="px-6 py-4 text-[#4B5563] tabular-nums">
                          {new Date(s.created_at || Date.now()).toLocaleDateString()}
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
    </div>
  );
};
