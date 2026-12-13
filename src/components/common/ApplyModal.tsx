import React, { useEffect, useState } from 'react';
import { X, CheckCircle2, AlertCircle, Send, PhoneCall } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../context/AuthContext';
import {
  FIELD_LIMITS,
  validateEmail,
  validateMessage,
  validateName,
  validateOptionalLength,
  validatePhone,
} from '../../utils/formValidation';

interface ApplyLeadFormProps {
  collegeId?: string | null;
  collegeName?: string | null;
  source: string;
  title?: string;
  subtitle?: string;
  submitLabel?: string;
  compact?: boolean;
  onSuccess?: () => void;
}

export const AdmissionGuidanceForm: React.FC<ApplyLeadFormProps> = ({
  collegeId = null,
  collegeName = null,
  source,
  title = 'Admission Guidance & Enquiry',
  subtitle = 'Share your academic background and preferred location. Our advisors will guide you within 1 business day.',
  submitLabel = 'Submit Application',
  compact = false,
  onSuccess,
}) => {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [qualification, setQualification] = useState('');
  const [query, setQuery] = useState('');

  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (user) {
      setName((prev) => prev || user.user_metadata?.full_name || '');
      setEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  const validate = () => {
    const next: Record<string, string | undefined> = {};
    const nameErr = validateName(name);
    const phoneErr = validatePhone(phone);
    const emailErr = validateEmail(email, false);
    const cityErr = validateOptionalLength(city, FIELD_LIMITS.city, 'City');
    const stateErr = validateOptionalLength(state, FIELD_LIMITS.state, 'State');
    const qualErr = validateOptionalLength(qualification, FIELD_LIMITS.qualification, 'Qualification');
    const msgErr = validateMessage(query, false, FIELD_LIMITS.message);

    if (nameErr) next.name = nameErr;
    if (phoneErr) next.phone = phoneErr;
    if (emailErr) next.email = emailErr;
    if (cityErr) next.city = cityErr;
    if (stateErr) next.state = stateErr;
    if (qualErr) next.qualification = qualErr;
    if (msgErr) next.query = msgErr;

    setErrors(next);
    return Object.values(next).every((v) => !v);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const normalizedSource = source.trim().slice(0, FIELD_LIMITS.source);
      const baseMessage =
        query.trim() ||
        (collegeName
          ? `Admission enquiry for ${collegeName}`
          : 'Admission guidance enquiry');

      const payload: Record<string, any> = {
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || null,
        city: city.trim() || null,
        state: state.trim() || null,
        qualification: qualification.trim() || null,
        message: baseMessage,
        college_id: collegeId || null,
        user_id: user?.id ?? null,
        source: normalizedSource,
        status: 'new',
      };

      // Insert only; never chain .select() per RLS policy (anon cannot SELECT enquiries)
      const { error } = await supabase.from('enquiries').insert(payload);

      if (error) {
        // Fallback cleanly if Script 6 columns aren't applied on Supabase yet
        const msg = error.message || '';
        if (msg.includes('column') || msg.includes('schema cache')) {
          const fallbackNotes = [
            city.trim() ? `City: ${city.trim()}` : '',
            state.trim() ? `State: ${state.trim()}` : '',
            qualification.trim() ? `Qualification: ${qualification.trim()}` : '',
            `Source: ${normalizedSource}`,
          ]
            .filter(Boolean)
            .join(' | ');

          const { error: fallbackErr } = await supabase.from('enquiries').insert({
            name: name.trim(),
            email: email.trim() || 'no-email@provided.local',
            phone: phone.trim(),
            message: `${baseMessage}${fallbackNotes ? ` (${fallbackNotes})` : ''}`.slice(0, FIELD_LIMITS.message),
            college_id: collegeId || null,
            user_id: user?.id ?? null,
            status: 'new',
          });
          if (fallbackErr) throw fallbackErr;
        } else {
          throw error;
        }
      }

      setSubmitted(true);
      setPhone('');
      setCity('');
      setState('');
      setQualification('');
      setQuery('');
      if (!user) {
        setName('');
        setEmail('');
      }
      onSuccess?.();
    } catch (err: any) {
      setSubmitError(err?.message || 'Unable to submit your application right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="py-8 flex flex-col items-start gap-4">
        <CheckCircle2 className="w-7 h-7 text-black" aria-hidden="true" />
        <div className="flex flex-col gap-1">
          <h3 className="text-lg font-bold text-black">Request Received</h3>
          <p className="text-sm text-[#4B5563] leading-relaxed">
            {collegeName
              ? `Thank you for applying to ${collegeName}. An academic advisor will reach out within 1 business day.`
              : 'Thank you. Our academic advisors have received your details and will reach out within 1 business day.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="button button--outline text-xs min-h-[44px]"
        >
          Submit Another Request
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      {!compact && (
        <div className="pb-3 border-b border-[#E5E7EB]">
          <h3 className="text-lg font-bold text-black">{title}</h3>
          <p className="text-xs text-[#4B5563] mt-1">{subtitle}</p>
        </div>
      )}

      {submitError && (
        <div role="alert" className="p-3.5 bg-[#FEF2F2] border border-[#DC2626] text-[#DC2626] text-xs flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`apply-name-${source}`} className="text-xs font-semibold uppercase tracking-[0.06em] text-black">
            Full Name <span className="text-[#DC2626]">*</span>
          </label>
          <input
            id={`apply-name-${source}`}
            type="text"
            required
            maxLength={FIELD_LIMITS.name}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
            }}
            placeholder="Your full name"
            className={`min-h-[44px] bg-white border px-3.5 py-2.5 text-sm text-black focus:outline-none ${
              errors.name ? 'border-[#DC2626]' : 'border-[#E5E7EB] focus:border-black'
            }`}
          />
          {errors.name && <span className="text-xs text-[#DC2626]">{errors.name}</span>}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={`apply-phone-${source}`} className="text-xs font-semibold uppercase tracking-[0.06em] text-black">
            Mobile Number <span className="text-[#DC2626]">*</span>
          </label>
          <input
            id={`apply-phone-${source}`}
            type="tel"
            required
            maxLength={FIELD_LIMITS.phone}
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
            }}
            placeholder="+91 98765 43210"
            className={`min-h-[44px] bg-white border px-3.5 py-2.5 text-sm text-black focus:outline-none ${
              errors.phone ? 'border-[#DC2626]' : 'border-[#E5E7EB] focus:border-black'
            }`}
          />
          {errors.phone && <span className="text-xs text-[#DC2626]">{errors.phone}</span>}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={`apply-email-${source}`} className="text-xs font-semibold uppercase tracking-[0.06em] text-black">
            Email (Optional)
          </label>
          <input
            id={`apply-email-${source}`}
            type="email"
            maxLength={FIELD_LIMITS.email}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
            }}
            placeholder="you@example.com"
            className={`min-h-[44px] bg-white border px-3.5 py-2.5 text-sm text-black focus:outline-none ${
              errors.email ? 'border-[#DC2626]' : 'border-[#E5E7EB] focus:border-black'
            }`}
          />
          {errors.email && <span className="text-xs text-[#DC2626]">{errors.email}</span>}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={`apply-qualification-${source}`} className="text-xs font-semibold uppercase tracking-[0.06em] text-black">
            Qualification
          </label>
          <input
            id={`apply-qualification-${source}`}
            type="text"
            maxLength={FIELD_LIMITS.qualification}
            value={qualification}
            onChange={(e) => {
              setQualification(e.target.value);
              if (errors.qualification) setErrors((p) => ({ ...p, qualification: undefined }));
            }}
            placeholder="12th / Graduate / Working"
            className={`min-h-[44px] bg-white border px-3.5 py-2.5 text-sm text-black focus:outline-none ${
              errors.qualification ? 'border-[#DC2626]' : 'border-[#E5E7EB] focus:border-black'
            }`}
          />
          {errors.qualification && <span className="text-xs text-[#DC2626]">{errors.qualification}</span>}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={`apply-city-${source}`} className="text-xs font-semibold uppercase tracking-[0.06em] text-black">
            City
          </label>
          <input
            id={`apply-city-${source}`}
            type="text"
            maxLength={FIELD_LIMITS.city}
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              if (errors.city) setErrors((p) => ({ ...p, city: undefined }));
            }}
            placeholder="Your city"
            className={`min-h-[44px] bg-white border px-3.5 py-2.5 text-sm text-black focus:outline-none ${
              errors.city ? 'border-[#DC2626]' : 'border-[#E5E7EB] focus:border-black'
            }`}
          />
          {errors.city && <span className="text-xs text-[#DC2626]">{errors.city}</span>}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={`apply-state-${source}`} className="text-xs font-semibold uppercase tracking-[0.06em] text-black">
            State
          </label>
          <input
            id={`apply-state-${source}`}
            type="text"
            maxLength={FIELD_LIMITS.state}
            value={state}
            onChange={(e) => {
              setState(e.target.value);
              if (errors.state) setErrors((p) => ({ ...p, state: undefined }));
            }}
            placeholder="Your state"
            className={`min-h-[44px] bg-white border px-3.5 py-2.5 text-sm text-black focus:outline-none ${
              errors.state ? 'border-[#DC2626]' : 'border-[#E5E7EB] focus:border-black'
            }`}
          />
          {errors.state && <span className="text-xs text-[#DC2626]">{errors.state}</span>}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor={`apply-query-${source}`} className="text-xs font-semibold uppercase tracking-[0.06em] text-black">
            Query / Program Interest
          </label>
          <span className="text-[11px] tabular-nums text-[#4B5563]">
            {query.length}/{FIELD_LIMITS.message}
          </span>
        </div>
        <textarea
          id={`apply-query-${source}`}
          rows={3}
          maxLength={FIELD_LIMITS.message}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (errors.query) setErrors((p) => ({ ...p, query: undefined }));
          }}
          placeholder="Preferred degree, entrance score, or questions about fees & scholarships"
          className={`bg-white border p-3 text-sm text-black focus:outline-none ${
            errors.query ? 'border-[#DC2626]' : 'border-[#E5E7EB] focus:border-black'
          }`}
        />
        {errors.query && <span className="text-xs text-[#DC2626]">{errors.query}</span>}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="button text-sm w-full min-h-[44px] disabled:opacity-50"
      >
        <Send className="w-4 h-4" aria-hidden="true" />
        <span>{submitting ? 'Submitting...' : submitLabel}</span>
      </button>
    </form>
  );
};

interface ApplyModalProps {
  isOpen: boolean;
  onClose: () => void;
  collegeId?: string | null;
  collegeName?: string | null;
  source?: string;
}

export const ApplyModal: React.FC<ApplyModalProps> = ({
  isOpen,
  onClose,
  collegeId = null,
  collegeName = null,
  source = 'college_card',
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/75 flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto"
    >
      <div className="bg-white border-2 border-black max-w-xl w-full max-h-[92dvh] overflow-y-auto p-5 sm:p-8 flex flex-col gap-5 relative my-auto">
        <div className="flex items-start justify-between gap-4 border-b border-[#E5E7EB] pb-4">
          <div className="min-w-0">
            <span className="eyebrow text-xs uppercase tracking-[0.12em] block mb-1">
              Admission Desk
            </span>
            <h2 id="apply-modal-title" className="text-lg sm:text-xl font-bold text-black break-words">
              {collegeName ? `Apply / Book Your Seat · ${collegeName}` : 'Book Your Seat / Apply Now'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close application modal"
            className="min-h-[44px] min-w-[44px] border border-[#E5E7EB] flex items-center justify-center text-black hover:bg-[#DC2626] hover:border-[#DC2626] hover:text-white transition-colors shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <AdmissionGuidanceForm
          collegeId={collegeId}
          collegeName={collegeName}
          source={source}
          compact
          submitLabel="Submit Application"
        />
      </div>
    </div>
  );
};

export const CallbackModal: React.FC = () => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredTime, setPreferredTime] = useState('Morning (9 AM - 12 PM)');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const handler = () => {
      setSubmitted(false);
      setSubmitError(null);
      setIsOpen(true);
    };
    window.addEventListener('open-callback-modal', handler);
    return () => window.removeEventListener('open-callback-modal', handler);
  }, []);

  useEffect(() => {
    if (user) {
      setName((prev) => prev || user.user_metadata?.full_name || '');
    }
  }, [user]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const next: Record<string, string | undefined> = {};
    const nameErr = validateName(name);
    const phoneErr = validatePhone(phone);
    const msgErr = validateMessage(message, false);
    if (nameErr) next.name = nameErr;
    if (phoneErr) next.phone = phoneErr;
    if (msgErr) next.message = msgErr;
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;

    setSubmitting(true);
    try {
      const { error } = await supabase.from('callback_requests').insert({
        name: name.trim(),
        phone: phone.trim(),
        preferred_time: preferredTime,
        message: message.trim() || 'Free counselling request',
        user_id: user?.id ?? null,
        status: 'pending',
      });
      if (error) throw error;
      setSubmitted(true);
      setPhone('');
      setMessage('');
    } catch (err: any) {
      setSubmitError(err?.message || 'Unable to submit callback request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="callback-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) setIsOpen(false);
      }}
      className="fixed inset-0 z-50 bg-black/75 flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto"
    >
      <div className="bg-white border-2 border-black max-w-md w-full p-6 sm:p-8 flex flex-col gap-5 relative my-auto">
        <div className="flex items-start justify-between gap-4 border-b border-[#E5E7EB] pb-4">
          <div>
            <span className="eyebrow text-xs uppercase tracking-[0.12em] block mb-1">Free Counselling</span>
            <h2 id="callback-modal-title" className="text-lg font-bold text-black">
              Request a Free Callback
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close callback modal"
            className="min-h-[44px] min-w-[44px] border border-[#E5E7EB] flex items-center justify-center text-black hover:bg-[#DC2626] hover:border-[#DC2626] hover:text-white transition-colors shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {submitted ? (
          <div className="py-6 flex flex-col items-start gap-4">
            <CheckCircle2 className="w-7 h-7 text-black" aria-hidden="true" />
            <h3 className="text-base font-bold text-black">Callback Scheduled</h3>
            <p className="text-sm text-[#4B5563]">
              Our academic counsellor will call you during {preferredTime}.
            </p>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="button text-xs min-h-[44px]"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            {submitError && (
              <div role="alert" className="p-3 bg-[#FEF2F2] border border-[#DC2626] text-[#DC2626] text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label htmlFor="cb-modal-name" className="text-xs font-semibold uppercase tracking-[0.06em] text-black">
                Full Name <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="cb-modal-name"
                type="text"
                required
                maxLength={FIELD_LIMITS.name}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="min-h-[44px] bg-white border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-black focus:outline-none focus:border-black"
              />
              {errors.name && <span className="text-xs text-[#DC2626]">{errors.name}</span>}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="cb-modal-phone" className="text-xs font-semibold uppercase tracking-[0.06em] text-black">
                Mobile Number <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="cb-modal-phone"
                type="tel"
                required
                maxLength={FIELD_LIMITS.phone}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="min-h-[44px] bg-white border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-black focus:outline-none focus:border-black"
              />
              {errors.phone && <span className="text-xs text-[#DC2626]">{errors.phone}</span>}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="cb-modal-time" className="text-xs font-semibold uppercase tracking-[0.06em] text-black">
                Preferred Slot
              </label>
              <select
                id="cb-modal-time"
                value={preferredTime}
                onChange={(e) => setPreferredTime(e.target.value)}
                className="min-h-[44px] bg-white border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-black focus:outline-none focus:border-black"
              >
                <option value="Morning (9 AM - 12 PM)">Morning (9 AM - 12 PM)</option>
                <option value="Afternoon (12 PM - 4 PM)">Afternoon (12 PM - 4 PM)</option>
                <option value="Evening (4 PM - 8 PM)">Evening (4 PM - 8 PM)</option>
                <option value="Anytime">Anytime</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="cb-modal-msg" className="text-xs font-semibold uppercase tracking-[0.06em] text-black">
                Course or Exam Interest (Optional)
              </label>
              <textarea
                id="cb-modal-msg"
                rows={2}
                maxLength={FIELD_LIMITS.message}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="e.g., B.Tech / MBA / NEET counselling"
                className="bg-white border border-[#E5E7EB] p-3 text-sm text-black focus:outline-none focus:border-black"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="button text-sm w-full min-h-[44px] disabled:opacity-50"
            >
              <PhoneCall className="w-4 h-4" aria-hidden="true" />
              <span>{submitting ? 'Submitting...' : 'Get Free Counselling'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
