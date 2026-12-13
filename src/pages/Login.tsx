import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, AlertCircle, LogIn } from 'lucide-react';
import { authService } from '../services/authService';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = (location.state as any)?.from?.pathname;
  const redirectTarget = fromPath && fromPath !== '/login' && fromPath !== '/signup' ? fromPath : '/dashboard';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await signIn(email, password);
      const user = data.user;
      if (user) {
        const role = await authService.getUserRole(user.id, user.email);
        if (role === 'admin' && redirectTarget === '/dashboard') {
          navigate('/admin', { replace: true });
        } else {
          navigate(redirectTarget, { replace: true });
        }
      } else {
        navigate(redirectTarget, { replace: true });
      }
    } catch (err: any) {
      setError(err.message || 'Failed to sign in. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleLogin} className="flex flex-col gap-5">
      <div className="border-b border-[#E5E7EB] pb-4">
        <span className="eyebrow text-xs uppercase tracking-[0.12em] block mb-1">Student Portal</span>
        <h2 className="text-xl font-bold text-[#000000] tracking-tight">Sign in to your account</h2>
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
        <label htmlFor="login-email" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000]">
          Email Address
        </label>
        <div className="relative">
          <Mail className="w-4 h-4 text-[#4B5563] absolute left-3.5 top-3.5" aria-hidden="true" />
          <input
            id="login-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@example.com"
            className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] pl-10 pr-4 py-2.5 text-sm text-[#000000] placeholder:text-[#6B7280] focus:outline-none focus:border-[#000000]"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="login-password" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000]">
          Password
        </label>
        <div className="relative">
          <Lock className="w-4 h-4 text-[#4B5563] absolute left-3.5 top-3.5" aria-hidden="true" />
          <input
            id="login-password"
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
        <LogIn className="w-4 h-4" aria-hidden="true" />
        <span>{loading ? 'Signing in...' : 'Sign In'}</span>
      </button>

      <div className="text-center text-xs text-[#4B5563] pt-3 border-t border-[#E5E7EB]">
        Don't have an account?{' '}
        <Link to="/signup" state={location.state} className="text-[#000000] font-semibold underline hover:text-[#DC2626]">
          Sign up
        </Link>
      </div>
    </form>
  );
};
