import React, { useEffect, useState } from 'react';
import { Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../context/AuthContext';
import { FIELD_LIMITS, EnquiryFormErrors, validateEnquiryForm } from '../../utils/formValidation';

interface CollegeOption {
  id: string;
  name: string;
}

interface EnquiryFormProps {
  defaultCollegeId?: string;
  defaultCourseId?: string;
}

export const EnquiryForm: React.FC<EnquiryFormProps> = ({
  defaultCollegeId = '',
  defaultCourseId = '',
}) => {
  const { user } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [collegeId, setCollegeId] = useState(defaultCollegeId);
  const [courseId, setCourseId] = useState(defaultCourseId);
  const [message, setMessage] = useState('');

  const [colleges, setColleges] = useState<CollegeOption[]>([]);
  const [programsList, setProgramsList] = useState<{ id: string; name: string; category: string }[]>([]);
  const [optionsLoading, setOptionsLoading] = useState(true);

  const [errors, setErrors] = useState<EnquiryFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (defaultCollegeId) setCollegeId(defaultCollegeId);
  }, [defaultCollegeId]);

  useEffect(() => {
    if (defaultCourseId) setCourseId(defaultCourseId);
  }, [defaultCourseId]);

  useEffect(() => {
    if (user) {
      setName((prev) => prev || user.user_metadata?.full_name || '');
      setEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    async function loadOptions() {
      try {
        setOptionsLoading(true);
        const [colRes, progRes] = await Promise.all([
          supabase.from('colleges').select('id, name, is_published').order('name', { ascending: true }),
          supabase
            .from('programs')
            .select('id, name, category')
            .eq('is_published', true)
            .order('sort_order', { ascending: true }),
        ]);

        if (!active) return;

        if (!colRes.error && colRes.data) {
          setColleges(
            colRes.data
              .filter((c: any) => c.is_published !== false)
              .map((c: any) => ({ id: String(c.id), name: c.name }))
          );
        }
        if (!progRes.error && progRes.data) {
          setProgramsList(
            progRes.data.map((p: any) => ({
              id: String(p.id),
              name: p.name,
              category: p.category || '',
            }))
          );
        }
      } catch (err) {
        console.warn('Could not load college/program options:', err);
      } finally {
        if (active) setOptionsLoading(false);
      }
    }
    loadOptions();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validationErrors = validateEnquiryForm({
      name,
      email,
      phone,
      message,
      collegeId,
      courseId,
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
        email: email.trim(),
        phone: phone.trim(),
        message: message.trim(),
        college_id: collegeId ? collegeId : null,
        qualification: courseId ? courseId : null,
        user_id: user?.id ?? null,
        status: 'new',
      };

      const { error } = await supabase.from('enquiries').insert(payload);

      if (error) {
        throw error;
      }

      setSubmitted(true);
      setPhone('');
      setMessage('');
      setCollegeId('');
      setCourseId('');
      if (!user) {
        setName('');
        setEmail('');
      }
    } catch (err: any) {
      setSubmitError(err?.message || 'Unable to submit your enquiry right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-start py-8 gap-4">
        <CheckCircle2 className="w-6 h-6 text-black" aria-hidden="true" />
        <h3 className="text-lg font-bold text-black">Enquiry Submitted</h3>
        <p className="text-sm text-[#4B5563] max-w-sm leading-relaxed">
          Thank you for reaching out. Our academic advisors have received your enquiry and will respond within 24 hours.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="button button--outline text-xs min-h-[44px]"
        >
          Send Another Enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div className="pb-3 border-b border-[#E5E7EB]">
        <h3 className="text-lg font-bold text-black">Submit an Enquiry</h3>
        <p className="text-xs text-[#4B5563] mt-1">
          Ask about admissions, fees, scholarships, or specific programs.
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
          <label htmlFor="enquiry-name" className="text-xs font-medium text-black">
            Full Name <span className="text-[#DC2626]">*</span>
          </label>
          <span className="text-[11px] tabular-nums text-[#4B5563]">
            {name.length}/{FIELD_LIMITS.name}
          </span>
        </div>
        <input
          id="enquiry-name"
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
            <label htmlFor="enquiry-email" className="text-xs font-medium text-black">
              Email Address <span className="text-[#DC2626]">*</span>
            </label>
            <span className="text-[11px] tabular-nums text-[#4B5563]">
              {email.length}/{FIELD_LIMITS.email}
            </span>
          </div>
          <input
            id="enquiry-email"
            type="email"
            required
            maxLength={FIELD_LIMITS.email}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
            }}
            placeholder="you@example.com"
            className={`bg-white border px-3.5 py-2.5 text-sm text-black focus:outline-none min-h-[44px] ${
              errors.email ? 'border-[#DC2626]' : 'border-[#E5E7EB] focus:border-black'
            }`}
          />
          {errors.email && <span className="text-xs text-[#DC2626]">{errors.email}</span>}
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="enquiry-phone" className="text-xs font-medium text-black">
              Phone Number <span className="text-[#DC2626]">*</span>
            </label>
            <span className="text-[11px] tabular-nums text-[#4B5563]">
              {phone.length}/{FIELD_LIMITS.phone}
            </span>
          </div>
          <input
            id="enquiry-phone"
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
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="enquiry-college" className="text-xs font-medium text-black">
            College (Optional)
          </label>
          <select
            id="enquiry-college"
            value={collegeId}
            onChange={(e) => setCollegeId(e.target.value)}
            disabled={optionsLoading}
            className="bg-white border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-black focus:outline-none focus:border-black disabled:opacity-60 min-h-[44px]"
          >
            <option value="">-- Any College --</option>
            {colleges.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="enquiry-course" className="text-xs font-medium text-black">
            Degree Program (Optional)
          </label>
          <select
            id="enquiry-course"
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            disabled={optionsLoading}
            className="bg-white border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-black focus:outline-none focus:border-black disabled:opacity-60 min-h-[44px]"
          >
            <option value="">-- Any Program --</option>
            {programsList.length > 0 ? (
              programsList.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name} ({p.category})
                </option>
              ))
            ) : (
              <>
                <option value="B.Tech">B.Tech (Engineering)</option>
                <option value="M.Tech">M.Tech (Engineering)</option>
                <option value="MBA">MBA (Management)</option>
                <option value="BBA">BBA (Management)</option>
                <option value="MBBS">MBBS (Medical)</option>
                <option value="BDS">BDS (Medical)</option>
                <option value="BAMS">BAMS (Medical)</option>
                <option value="B.Pharm">B.Pharm (Pharmacy)</option>
                <option value="D.Pharm">D.Pharm (Pharmacy)</option>
              </>
            )}
          </select>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="enquiry-message" className="text-xs font-medium text-black">
            Message <span className="text-[#DC2626]">*</span>
          </label>
          <span className="text-[11px] tabular-nums text-[#4B5563]">
            {message.length}/{FIELD_LIMITS.message}
          </span>
        </div>
        <textarea
          id="enquiry-message"
          rows={4}
          required
          maxLength={FIELD_LIMITS.message}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
          }}
          placeholder="How can we assist your educational journey?"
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
        <Send className="w-4 h-4" aria-hidden="true" />
        <span>{submitting ? 'Submitting Enquiry...' : 'Submit Enquiry'}</span>
      </button>
    </form>
  );
};
