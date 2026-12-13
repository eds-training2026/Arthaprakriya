import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, AlertCircle, Shield } from 'lucide-react';
import { authService } from '../services/authService';

export const AdminLogin: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn, signOut } = useAuth();
  const navigate = useNavigate();

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await signIn(email, password);
      const user = data.user;
      if (!user) {
        throw new Error('Authentication failed.');
      }

      const role = await authService.getUserRole(user.id, user.email);
      if (role !== 'admin') {
        await signOut();
        setError('Access denied. This account does not have administrator privileges.');
        return;
      }

      navigate('/admin', { replace: true });
    } catch (err: any) {
      setError(err.message || 'Failed to sign in to admin portal.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleAdminLogin} className="flex flex-col gap-5">
      <div className="flex items-start gap-3 border-b border-[#E5E7EB] pb-4">
        <div className="w-10 h-10 bg-[#000000] text-[#FFFFFF] flex items-center justify-center shrink-0">
          <Shield className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <span className="eyebrow text-xs uppercase tracking-[0.12em] block">Restricted Access</span>
          <h2 className="text-xl font-bold text-[#000000] leading-tight tracking-tight">Administrator Sign In</h2>
          <p className="text-xs text-[#4B5563] mt-0.5">Authorized staff accounts only</p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3.5 bg-[#FEF2F2] border border-[#DC2626] text-[#DC2626] text-xs font-medium flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="admin-email" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000]">
          Admin Email
        </label>
        <div className="relative">
          <Mail className="w-4 h-4 text-[#4B5563] absolute left-3.5 top-3.5" aria-hidden="true" />
          <input
            id="admin-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@arthaprakriya.com"
            className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] pl-10 pr-4 py-2.5 text-sm text-[#000000] placeholder:text-[#6B7280] focus:outline-none focus:border-[#000000]"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="admin-password" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000]">
          Password
        </label>
        <div className="relative">
          <Lock className="w-4 h-4 text-[#4B5563] absolute left-3.5 top-3.5" aria-hidden="true" />
          <input
            id="admin-password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] pl-10 pr-4 py-2.5 text-sm text-[#000000] placeholder:text-[#6B7280] focus:outline-none focus:border-[#000000]"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="button w-full min-h-[44px] text-sm flex items-center justify-center gap-2 mt-1 disabled:opacity-50"
      >
        <Shield className="w-4 h-4" aria-hidden="true" />
        <span>{loading ? 'Verifying Admin...' : 'Sign In to Admin Portal'}</span>
      </button>

      <div className="text-center text-xs text-[#4B5563] pt-3 border-t border-[#E5E7EB]">
        Student account?{' '}
        <Link to="/login" className="text-[#000000] font-semibold underline hover:text-[#DC2626]">
          Go to Student Login
        </Link>
      </div>
    </form>
  );
};
