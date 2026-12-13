import React, { useEffect, useState } from 'react';
import { Search, BadgeCheck, User, CheckCircle2, AlertCircle, Send } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import {
  FIELD_LIMITS,
  validateEmail,
  validateMessage,
  validateName,
  validateOptionalLength,
  validatePhone,
} from '../utils/formValidation';

export const Counsellors: React.FC = () => {
  const [counsellors, setCounsellors] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  // Become a Counsellor form state
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [experience, setExperience] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadCounsellors() {
      try {
        setLoading(true);
        let query = supabase
          .from('counsellors')
          .select('*')
          .eq('is_published', true)
          .order('is_verified', { ascending: false })
          .order('years_experience', { ascending: false });

        const q = searchTerm.trim();
        if (q) {
          const safe = q.replace(/,/g, ' ');
          query = query.or(`full_name.ilike.%${safe}%,city.ilike.%${safe}%`);
        }

        const { data, error } = await query;
        if (!active) return;
        if (!error && data) {
          setCounsellors(data);
        } else {
          setCounsellors([]);
        }
      } catch {
        if (active) setCounsellors([]);
      } finally {
        if (active) setLoading(false);
      }
    }

    const t = setTimeout(loadCounsellors, 180);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [searchTerm]);

  const handleApplyCounsellor = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const next: Record<string, string | undefined> = {};
    const nameErr = validateName(name);
    const phoneErr = validatePhone(phone);
    const emailErr = validateEmail(email, false);
    const cityErr = validateOptionalLength(city, FIELD_LIMITS.city, 'City');
    const stateErr = validateOptionalLength(state, FIELD_LIMITS.state, 'State');
    const expErr = validateOptionalLength(experience, FIELD_LIMITS.experience, 'Experience');
    const msgErr = validateMessage(message, false, FIELD_LIMITS.counsellorMessage);

    if (nameErr) next.name = nameErr;
    if (phoneErr) next.phone = phoneErr;
    if (emailErr) next.email = emailErr;
    if (cityErr) next.city = cityErr;
    if (stateErr) next.state = stateErr;
    if (expErr) next.experience = expErr;
    if (msgErr) next.message = msgErr;

    setErrors(next);
    if (Object.values(next).some(Boolean)) return;

    setSubmitting(true);
    try {
      // Insert only; NEVER chain .select() per RLS policy
      const { error } = await supabase.from('counsellor_applications').insert({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || null,
        city: city.trim() || null,
        state: state.trim() || null,
        experience: experience.trim() || null,
        message: message.trim() || null,
        status: 'new',
      });

      if (error) throw error;

      setSubmitted(true);
      setName('');
      setPhone('');
      setEmail('');
      setCity('');
      setState('');
      setExperience('');
      setMessage('');
    } catch (err: any) {
      setSubmitError(err?.message || 'Could not submit application right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white text-black">
      {/* Header & Search */}
      <section className="max-w-6xl mx-auto px-4 sm:px-8 py-12 sm:py-16 flex flex-col gap-6">
        <div className="flex flex-col gap-3 max-w-2xl">
          <span className="eyebrow text-xs uppercase tracking-wider">Academic Mentors</span>
          <h1>Verified Education Counsellors</h1>
          <p className="lead">
            Connect with experienced advisors across India for personalized college shortlisting, entrance guidance, and admission support.
          </p>
        </div>

        <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#4B5563] absolute left-3.5 top-3.5" aria-hidden="true" />
            <input
              type="text"
              aria-label="Search counsellors by name or city"
              placeholder="Search counsellors by name or city..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full min-h-[44px] bg-white border border-[#E5E7EB] pl-10 pr-4 py-2 text-sm text-black placeholder-[#4B5563] focus:outline-none focus:border-black"
            />
          </div>
          <a
            href="#become-counsellor"
            className="button button--outline text-xs min-h-[44px] shrink-0"
          >
            Become a Counsellor
          </a>
        </div>
      </section>

      {/* Directory */}
      <section className="swiss-grid">
        <div className="col-span-12">
          {loading ? (
            <div className="py-12 text-center text-sm text-[#4B5563]">Loading counsellors...</div>
          ) : counsellors.length === 0 ? (
            <div className="bg-[#F5F5F5] border border-[#E5E7EB] p-10 text-center flex flex-col items-center gap-3">
              <h2 className="text-base font-bold text-black">No Counsellors Found</h2>
              <p className="text-sm text-[#4B5563]">
                {searchTerm ? 'Try clearing your search filter.' : 'Counsellor profiles will appear here once published.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {counsellors.map((c) => (
                <div key={c.id} className="bg-white border border-[#E5E7EB] p-6 flex flex-col justify-between gap-5">
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 bg-[#F5F5F5] border border-[#E5E7EB] overflow-hidden shrink-0 flex items-center justify-center">
                      {c.photo_url ? (
                        <img
                          src={c.photo_url}
                          alt={c.full_name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-6 h-6 text-[#4B5563]" aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h2 className="text-base font-bold text-black break-words">{c.full_name}</h2>
                        {c.is_verified && (
                          <span
                            title="Verified Counsellor"
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#DC2626] uppercase tracking-wider"
                          >
                            <BadgeCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>Verified</span>
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#4B5563] mt-1">
                        {[c.city, c.state].filter(Boolean).join(', ') || 'Pan-India'}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[#E5E7EB] text-xs tabular-nums">
                    <div>
                      <span className="text-[#4B5563] block">Experience</span>
                      <strong className="text-black text-sm">
                        {c.years_experience != null ? `${c.years_experience} yrs` : '—'}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#4B5563] block">Admissions</span>
                      <strong className="text-black text-sm">
                        {c.successful_admissions != null
                          ? `${Number(c.successful_admissions).toLocaleString('en-IN')}+`
                          : '—'}
                      </strong>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => window.dispatchEvent(new CustomEvent('open-callback-modal'))}
                    className="button button--outline text-xs py-2.5 px-4 min-h-[44px] w-full"
                  >
                    Request Counselling
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Become a Counsellor Application Form */}
      <section id="become-counsellor" className="swiss-grid bg-[#F5F5F5]">
        <div className="aside flex flex-col gap-3">
          <span className="eyebrow text-xs uppercase tracking-wider">Join Our Network</span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-black">
            Become a Counsellor
          </h2>
          <p className="text-sm text-[#4B5563] leading-relaxed">
            Are you an experienced education advisor or admissions mentor? Apply to join our verified counsellor directory.
          </p>
        </div>

        <div className="main bg-white border border-[#E5E7EB] p-6 sm:p-8">
          {submitted ? (
            <div className="py-6 flex flex-col items-start gap-4">
              <CheckCircle2 className="w-7 h-7 text-black" aria-hidden="true" />
              <h3 className="text-lg font-bold text-black">Application Submitted</h3>
              <p className="text-sm text-[#4B5563]">
                Thank you for applying. Our partner onboarding team will review your profile and get in touch.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="button button--outline text-xs min-h-[44px]"
              >
                Submit Another Application
              </button>
            </div>
          ) : (
            <form onSubmit={handleApplyCounsellor} noValidate className="flex flex-col gap-4">
              {submitError && (
                <div role="alert" className="p-3.5 bg-[#FEF2F2] border border-[#DC2626] text-[#DC2626] text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="ca-name" className="text-xs font-semibold uppercase tracking-[0.06em] text-black">
                    Full Name <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="ca-name"
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.name}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="min-h-[44px] bg-white border border-[#E5E7EB] px-3.5 py-2 text-sm focus:outline-none focus:border-black"
                  />
                  {errors.name && <span className="text-xs text-[#DC2626]">{errors.name}</span>}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="ca-phone" className="text-xs font-semibold uppercase tracking-[0.06em] text-black">
                    Phone Number <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="ca-phone"
                    type="tel"
                    required
                    maxLength={FIELD_LIMITS.phone}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="min-h-[44px] bg-white border border-[#E5E7EB] px-3.5 py-2 text-sm focus:outline-none focus:border-black"
                  />
                  {errors.phone && <span className="text-xs text-[#DC2626]">{errors.phone}</span>}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="ca-email" className="text-xs font-semibold uppercase tracking-[0.06em] text-black">
                    Email
                  </label>
                  <input
                    id="ca-email"
                    type="email"
                    maxLength={FIELD_LIMITS.email}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="min-h-[44px] bg-white border border-[#E5E7EB] px-3.5 py-2 text-sm focus:outline-none focus:border-black"
                  />
                  {errors.email && <span className="text-xs text-[#DC2626]">{errors.email}</span>}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="ca-city" className="text-xs font-semibold uppercase tracking-[0.06em] text-black">
                    City
                  </label>
                  <input
                    id="ca-city"
                    type="text"
                    maxLength={FIELD_LIMITS.city}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="min-h-[44px] bg-white border border-[#E5E7EB] px-3.5 py-2 text-sm focus:outline-none focus:border-black"
                  />
                  {errors.city && <span className="text-xs text-[#DC2626]">{errors.city}</span>}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="ca-state" className="text-xs font-semibold uppercase tracking-[0.06em] text-black">
                    State
                  </label>
                  <input
                    id="ca-state"
                    type="text"
                    maxLength={FIELD_LIMITS.state}
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="min-h-[44px] bg-white border border-[#E5E7EB] px-3.5 py-2 text-sm focus:outline-none focus:border-black"
                  />
                  {errors.state && <span className="text-xs text-[#DC2626]">{errors.state}</span>}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="ca-exp" className="text-xs font-semibold uppercase tracking-[0.06em] text-black">
                    Counselling Experience
                  </label>
                  <input
                    id="ca-exp"
                    type="text"
                    maxLength={FIELD_LIMITS.experience}
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    placeholder="e.g., 5 years in Engineering & MBA admissions"
                    className="min-h-[44px] bg-white border border-[#E5E7EB] px-3.5 py-2 text-sm focus:outline-none focus:border-black"
                  />
                  {errors.experience && <span className="text-xs text-[#DC2626]">{errors.experience}</span>}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="ca-msg" className="text-xs font-semibold uppercase tracking-[0.06em] text-black">
                  About Your Background
                </label>
                <textarea
                  id="ca-msg"
                  rows={3}
                  maxLength={FIELD_LIMITS.counsellorMessage}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share streams or regions you specialize in"
                  className="bg-white border border-[#E5E7EB] p-3 text-sm focus:outline-none focus:border-black"
                />
                {errors.message && <span className="text-xs text-[#DC2626]">{errors.message}</span>}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="button text-sm min-h-[44px] w-full sm:w-fit px-6 disabled:opacity-50"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>{submitting ? 'Submitting Application...' : 'Submit Counsellor Application'}</span>
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
