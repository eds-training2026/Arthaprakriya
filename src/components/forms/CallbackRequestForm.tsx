import React, { useEffect, useState } from 'react';
import { PhoneCall, CheckCircle2, AlertCircle } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../context/AuthContext';
import { FIELD_LIMITS, CallbackFormErrors, validateCallbackForm } from '../../utils/formValidation';

const PREFERRED_TIME_OPTIONS = [
  'Morning (9 AM - 12 PM)',
  'Afternoon (12 PM - 4 PM)',
  'Evening (4 PM - 8 PM)',
  'Anytime',
];

export const CallbackRequestForm: React.FC = () => {
  const { user } = useAuth();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredTime, setPreferredTime] = useState(PREFERRED_TIME_OPTIONS[0]);
  const [message, setMessage] = useState('');

  const [errors, setErrors] = useState<CallbackFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (user) {
      setName((prev) => prev || user.user_metadata?.full_name || '');
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validationErrors = validateCallbackForm({
      name,
      phone,
      preferredTime,
      message,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const payload = {
        name: name.trim(),
        phone: phone.trim(),
        preferred_time: preferredTime,
        message: message.trim(),
        user_id: user?.id ?? null,
        status: 'pending',
      };

      const { error } = await supabase.from('callback_requests').insert(payload);

      if (error) {
        throw error;
      }

      setSubmitted(true);
      setPhone('');
      setMessage('');
      setPreferredTime(PREFERRED_TIME_OPTIONS[0]);
      if (!user) {
        setName('');
      }
    } catch (err: any) {
      setSubmitError(err?.message || 'Unable to submit callback request right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-start py-8 gap-4">
        <CheckCircle2 className="w-6 h-6 text-black" aria-hidden="true" />
        <h3 className="text-lg font-bold text-black">Callback Requested</h3>
        <p className="text-sm text-[#4B5563] max-w-sm leading-relaxed">
          Our admissions counselor will call you during your preferred time slot.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="button button--outline text-xs min-h-[44px]"
        >
          Request Another Callback
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div className="pb-3 border-b border-[#E5E7EB]">
        <h3 className="text-lg font-bold text-black">Request a Callback</h3>
        <p className="text-xs text-[#4B5563] mt-1">
          Leave your number and our counselor will call you back.
        </p>
      </div>

      {submitError && (
        <div className="p-3.5 bg-white border border-[#DC2626] text-[#DC2626] text-xs flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="callback-name" className="text-xs font-medium text-black">
            Your Name <span className="text-[#DC2626]">*</span>
          </label>
          <span className="text-[11px] tabular-nums text-[#4B5563]">
            {name.length}/{FIELD_LIMITS.name}
          </span>
        </div>
        <input
          id="callback-name"
          type="text"
          required
          maxLength={FIELD_LIMITS.name}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
          }}
          placeholder="Your full name"
          className={`bg-white border px-3.5 py-2.5 text-sm text-black focus:outline-none min-h-[44px] ${
            errors.name ? 'border-[#DC2626]' : 'border-[#E5E7EB] focus:border-black'
          }`}
        />
        {errors.name && <span className="text-xs text-[#DC2626]">{errors.name}</span>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="callback-phone" className="text-xs font-medium text-black">
              Phone Number <span className="text-[#DC2626]">*</span>
            </label>
            <span className="text-[11px] tabular-nums text-[#4B5563]">
              {phone.length}/{FIELD_LIMITS.phone}
            </span>
          </div>
          <input
            id="callback-phone"
            type="tel"
            required
            maxLength={FIELD_LIMITS.phone}
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
            }}
            placeholder="+91 98765 43210"
            className={`bg-white border px-3.5 py-2.5 text-sm text-black focus:outline-none min-h-[44px] ${
              errors.phone ? 'border-[#DC2626]' : 'border-[#E5E7EB] focus:border-black'
            }`}
          />
          {errors.phone && <span className="text-xs text-[#DC2626]">{errors.phone}</span>}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="callback-time" className="text-xs font-medium text-black">
            Preferred Time <span className="text-[#DC2626]">*</span>
          </label>
          <select
            id="callback-time"
            value={preferredTime}
            onChange={(e) => {
              setPreferredTime(e.target.value);
              if (errors.preferredTime) setErrors((prev) => ({ ...prev, preferredTime: undefined }));
            }}
            className={`bg-white border px-3.5 py-2.5 text-sm text-black focus:outline-none min-h-[44px] ${
              errors.preferredTime ? 'border-[#DC2626]' : 'border-[#E5E7EB] focus:border-black'
            }`}
          >
            {PREFERRED_TIME_OPTIONS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
          {errors.preferredTime && <span className="text-xs text-[#DC2626]">{errors.preferredTime}</span>}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="callback-message" className="text-xs font-medium text-black">
            Message (Optional)
          </label>
          <span className="text-[11px] tabular-nums text-[#4B5563]">
            {message.length}/{FIELD_LIMITS.message}
          </span>
        </div>
        <textarea
          id="callback-message"
          rows={3}
          maxLength={FIELD_LIMITS.message}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
          }}
          placeholder="Briefly share what you'd like to discuss (optional)"
          className={`bg-white border px-3.5 py-2.5 text-sm text-black focus:outline-none ${
            errors.message ? 'border-[#DC2626]' : 'border-[#E5E7EB] focus:border-black'
          }`}
        />
        {errors.message && <span className="text-xs text-[#DC2626]">{errors.message}</span>}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="button text-sm w-full mt-2 disabled:opacity-50 min-h-[44px]"
      >
        <PhoneCall className="w-4 h-4" aria-hidden="true" />
        <span>{submitting ? 'Submitting Request...' : 'Request Callback'}</span>
      </button>
    </form>
  );
};
