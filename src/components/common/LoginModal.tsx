import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { X, Mail, Lock, AlertCircle, LogIn } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  title = 'Sign in to View All Colleges',
  subtitle = 'Access the complete directory of partner institutions, eligibility criteria, and admission pathways.',
}) => {
  const { signIn } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signIn(email.trim(), password);
      setEmail('');
      setPassword('');
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to sign in. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-[#FFFFFF] border-2 border-[#000000] max-w-md w-full p-6 sm:p-8 flex flex-col gap-5 relative my-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close login modal"
          className="absolute top-3 right-3 min-h-[44px] min-w-[44px] flex items-center justify-center text-[#000000] hover:bg-[#F5F5F5] hover:text-[#DC2626] transition-colors"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="border-b border-[#E5E7EB] pb-4 pr-10">
          <span className="eyebrow text-xs uppercase tracking-[0.12em] block mb-1">
            Student Access
          </span>
          <h2 id="login-modal-title" className="text-xl font-bold text-[#000000] tracking-tight">
            {title}
          </h2>
          <p className="text-xs text-[#4B5563] mt-1.5 leading-relaxed">
            {subtitle}
          </p>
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

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="modal-login-email" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000]">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#4B5563] absolute left-3.5 top-3.5" aria-hidden="true" />
              <input
                id="modal-login-email"
                type="email"
                required
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@example.com"
                className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#E5E7EB] pl-10 pr-4 py-2.5 text-sm text-[#000000] placeholder:text-[#6B7280] focus:outline-none focus:border-[#000000]"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="modal-login-password" className="text-xs font-semibold uppercase tracking-[0.08em] text-[#000000]">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#4B5563] absolute left-3.5 top-3.5" aria-hidden="true" />
              <input
                id="modal-login-password"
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
            <span>{loading ? 'Signing in...' : 'Sign In & View All'}</span>
          </button>
        </form>

        <div className="text-center text-xs text-[#4B5563] pt-3 border-t border-[#E5E7EB]">
          Don&apos;t have an account?{' '}
          <Link
            to="/signup"
            state={{ from: location }}
            onClick={onClose}
            className="text-[#000000] font-semibold underline hover:text-[#DC2626]"
          >
            Create free account
          </Link>
        </div>
      </div>
    </div>
  );
};
