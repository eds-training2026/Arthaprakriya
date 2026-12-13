import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, User, AlertCircle, UserPlus, CheckCircle2 } from 'lucide-react';

export const Signup: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = (location.state as any)?.from?.pathname;
  const redirectTarget = fromPath && fromPath !== '/login' && fromPath !== '/signup' ? fromPath : '/dashboard';

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    setError('');
    setSuccessMessage('');

    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);

    try {
      const data = await signUp(name.trim(), email.trim(), password);
      if (data?.session) {
        setSuccessMessage('Account created! Redirecting...');
        setTimeout(() => {
          navigate(redirectTarget, { replace: true });
        }, 1000);
      } else {
        setSuccessMessage('Account created! Please check your email to verify your account before signing in.');
        setTimeout(() => {
          navigate('/login', { state: location.state });
        }, 2500);
      }
    } catch (err: any) {
      const msg = (err?.message || '').toLowerCase();
      if (msg.includes('rate limit') || err?.status === 429) {
        setError(
          'Email rate limit exceeded on Supabase Auth (built-in email allows 2 emails/hour). Please wait a few minutes before trying again, or disable "Confirm email" / configure Custom SMTP in your Supabase Dashboard.'
        );
      } else {
        setError(err?.message || 'Failed to create account. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSignup} className="flex flex-col gap-5">
      <div className="border-b border-[#E5E7EB] pb-4">
        <span className="eyebrow text-xs uppercase tracking-[0.12em] block mb-1">Student Registration</span>
        <h2 className="text-xl font-bold text-[#000000] tracking-tight">Create your account</h2>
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

      {successMessage && (
        <div
          role="status"
          className="p-3.5 bg-[#F5F5F5] border border-[#000000] text-[#000000] text-xs font-medium flex items-start gap-2.5"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#000000]" aria-hidden="true" />
          <span>{successMessage}</span>
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="signup-name" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000]">
          Full Name
        </label>
        <div className="relative">
          <User className="w-4 h-4 text-[#4B5563] absolute left-3.5 top-3.5" aria-hidden="true" />
          <input
            id="signup-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="John Doe"
            className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] pl-10 pr-4 py-2.5 text-sm text-[#000000] placeholder:text-[#6B7280] focus:outline-none focus:border-[#000000]"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="signup-email" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000]">
          Email Address
        </label>
        <div className="relative">
          <Mail className="w-4 h-4 text-[#4B5563] absolute left-3.5 top-3.5" aria-hidden="true" />
          <input
            id="signup-email"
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
        <label htmlFor="signup-password" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000]">
          Password
        </label>
        <div className="relative">
          <Lock className="w-4 h-4 text-[#4B5563] absolute left-3.5 top-3.5" aria-hidden="true" />
          <input
            id="signup-password"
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
        <UserPlus className="w-4 h-4" aria-hidden="true" />
        <span>{loading ? 'Creating account...' : 'Create Account'}</span>
      </button>

      <div className="text-center text-xs text-[#4B5563] pt-3 border-t border-[#E5E7EB]">
        Already have an account?{' '}
        <Link to="/login" state={location.state} className="text-[#000000] font-semibold underline hover:text-[#DC2626]">
          Sign in
        </Link>
      </div>
    </form>
  );
};
