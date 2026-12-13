import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, AlertCircle, LogIn, KeyRound, CheckCircle2 } from 'lucide-react';
import { authService } from '../services/authService';
import { supabase } from '../lib/supabaseClient';

type AuthMode = 'password' | 'otp' | 'forgot' | 'update_password';

export const Login: React.FC = () => {
  const [mode, setMode] = useState<AuthMode>('password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  const { signIn, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = (location.state as any)?.from?.pathname;
  const redirectTarget = fromPath && fromPath !== '/login' && fromPath !== '/signup' ? fromPath : '/dashboard';

  const navigateByRole = async (userId?: string, userEmail?: string) => {
    if (userId) {
      const role = await authService.getUserRole(userId, userEmail);
      if (role === 'admin' && redirectTarget === '/dashboard') {
        navigate('/admin', { replace: true });
        return;
      }
    }
    navigate(redirectTarget, { replace: true });
  };

  useEffect(() => {
    const hash = window.location.hash;
    if (hash) {
      const params = new URLSearchParams(hash.replace(/^#/, ''));
      const errDesc = params.get('error_description');
      const errCode = params.get('error_code');
      const type = params.get('type');
      if (type === 'recovery') {
        setMode('update_password');
      } else if (errDesc || errCode) {
        setError(
          errCode === 'otp_expired'
            ? 'Your sign-in link has expired or was already used. Request a fresh one-time code below.'
            : decodeURIComponent((errDesc || 'Authentication error').replace(/\+/g, ' '))
        );
      }
      if (errDesc || errCode) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setMode('update_password');
        setError('');
        setInfo('Enter a new password for your account.');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!authLoading && user && mode !== 'update_password') {
      navigateByRole(user.id, user.email);
    }
  }, [authLoading, user, mode]);

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      const data = await signIn(email.trim(), password);
      await navigateByRole(data.user?.id, data.user?.email);
    } catch (err: any) {
      setError(err.message || 'Failed to sign in. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const requestEmailOtp = async () => {
    setError('');
    setInfo('');
    if (!email.trim()) {
      setError('Please enter your registered email address.');
      return;
    }
    setLoading(true);
    try {
      const { error: otpError } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: {
          shouldCreateUser: false,
          emailRedirectTo: `${window.location.origin}/login`,
        },
      });
      if (otpError) throw otpError;
      setOtpSent(true);
      setInfo('A one-time verification code has been sent to your email.');
    } catch (err: any) {
      setError(err.message || 'Unable to send email code. Ensure your account exists.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    await requestEmailOtp();
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    const cleanedToken = otpCode.replace(/\s+/g, '');
    if (!cleanedToken) {
      setError('Please enter the verification code from your email.');
      return;
    }
    setLoading(true);
    try {
      const { data, error: verifyErr } = await supabase.auth.verifyOtp({
        email: email.trim(),
        token: cleanedToken,
        type: 'email',
      });
      if (verifyErr) throw verifyErr;
      await navigateByRole(data.user?.id, data.user?.email);
    } catch (err: any) {
      setError(err.message || 'Invalid or expired verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (!email.trim()) {
      setError('Please enter your account email.');
      return;
    }
    setLoading(true);
    try {
      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/login`,
      });
      if (resetErr) throw resetErr;
      setInfo('Password reset link sent. Please check your inbox.');
    } catch (err: any) {
      setError(err.message || 'Unable to send reset email.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      const { data, error: updateErr } = await supabase.auth.updateUser({ password: newPassword });
      if (updateErr) throw updateErr;
      setInfo('Password updated successfully.');
      await navigateByRole(data.user?.id, data.user?.email);
    } catch (err: any) {
      setError(err.message || 'Unable to update password.');
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError('');
    setInfo('');
    setOtpSent(false);
    setOtpCode('');
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="border-b border-[#E5E7EB] pb-4">
        <span className="eyebrow text-xs uppercase tracking-[0.12em] block mb-1">Portal</span>
        <h2 className="text-xl font-bold text-[#000000] tracking-tight">
          {mode === 'password'
            ? 'Sign in to your account'
            : mode === 'otp'
              ? 'Sign in with Email Code'
              : mode === 'update_password'
                ? 'Set a new password'
                : 'Reset your password'}
        </h2>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-2 border border-[#E5E7EB] text-xs font-semibold">
        <button
          type="button"
          onClick={() => switchMode('password')}
          className={`min-h-[40px] px-3 py-2 transition-colors ${
            mode === 'password' ? 'bg-black text-white' : 'bg-[#F5F5F5] text-black hover:bg-white'
          }`}
        >
          Password
        </button>
        <button
          type="button"
          onClick={() => switchMode('otp')}
          className={`min-h-[40px] px-3 py-2 border-l border-[#E5E7EB] transition-colors ${
            mode === 'otp' ? 'bg-black text-white' : 'bg-[#F5F5F5] text-black hover:bg-white'
          }`}
        >
          Email One-Time Code
        </button>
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

      {info && (
        <div
          role="status"
          className="p-3.5 bg-[#F5F5F5] border border-black text-black text-xs font-medium flex items-start gap-2.5"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{info}</span>
        </div>
      )}

      {mode === 'password' && (
        <form onSubmit={handlePasswordLogin} className="flex flex-col gap-4">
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
                placeholder="you@example.com"
                className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] pl-10 pr-4 py-2.5 text-sm text-[#000000] placeholder:text-[#6B7280] focus:outline-none focus:border-[#000000]"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="login-password" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000]">
                Password
              </label>
              <button
                type="button"
                onClick={() => switchMode('forgot')}
                className="text-xs font-medium text-[#4B5563] hover:text-[#DC2626] underline"
              >
                Forgot password?
              </button>
            </div>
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
        </form>
      )}

      {mode === 'otp' && !otpSent && (
        <form onSubmit={handleSendOtp} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="otp-email" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000]">
              Registered Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#4B5563] absolute left-3.5 top-3.5" aria-hidden="true" />
              <input
                id="otp-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] pl-10 pr-4 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000]"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="button w-full min-h-[44px] text-sm flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <KeyRound className="w-4 h-4" aria-hidden="true" />
            <span>{loading ? 'Sending Code...' : 'Send One-Time Code'}</span>
          </button>
        </form>
      )}

      {mode === 'otp' && otpSent && (
        <form onSubmit={handleVerifyOtp} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="otp-code" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000]">
              One-Time Code Sent to {email}
            </label>
            <input
              id="otp-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              placeholder="Enter 6-digit code"
              className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] px-4 py-2.5 text-sm tracking-widest tabular-nums text-[#000000] focus:outline-none focus:border-[#000000]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="button w-full min-h-[44px] text-sm flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <LogIn className="w-4 h-4" aria-hidden="true" />
            <span>{loading ? 'Verifying...' : 'Verify & Sign In'}</span>
          </button>
          <div className="flex items-center justify-between text-xs text-[#4B5563]">
            <button
              type="button"
              disabled={loading}
              onClick={requestEmailOtp}
              className="underline hover:text-black disabled:opacity-50"
            >
              Resend code
            </button>
            <button
              type="button"
              onClick={() => {
                setOtpSent(false);
                setOtpCode('');
                setInfo('');
                setError('');
              }}
              className="underline hover:text-black"
            >
              Use a different email
            </button>
          </div>
        </form>
      )}

      {mode === 'forgot' && (
        <form onSubmit={handleResetPassword} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="reset-email" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000]">
              Account Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#4B5563] absolute left-3.5 top-3.5" aria-hidden="true" />
              <input
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] pl-10 pr-4 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000]"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="button w-full min-h-[44px] text-sm disabled:opacity-50"
          >
            {loading ? 'Sending Reset Link...' : 'Send Password Reset Link'}
          </button>
          <button
            type="button"
            onClick={() => switchMode('password')}
            className="text-xs text-[#4B5563] underline hover:text-black"
          >
            Back to Password Login
          </button>
        </form>
      )}

      {mode === 'update_password' && (
        <form onSubmit={handleUpdatePassword} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="new-password" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000]">
              New Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#4B5563] absolute left-3.5 top-3.5" aria-hidden="true" />
              <input
                id="new-password"
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] pl-10 pr-4 py-2.5 text-sm text-[#000000] focus:outline-none focus:border-[#000000]"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="button w-full min-h-[44px] text-sm disabled:opacity-50"
          >
            {loading ? 'Updating Password...' : 'Save New Password'}
          </button>
        </form>
      )}

      <div className="text-center text-xs text-[#4B5563] pt-3 border-t border-[#E5E7EB]">
        Don&apos;t have an account?{' '}
        <Link to="/signup" state={location.state} className="text-[#000000] font-semibold underline hover:text-[#DC2626]">
          Sign up
        </Link>
      </div>
    </div>
  );
};
