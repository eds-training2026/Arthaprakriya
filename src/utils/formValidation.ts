export const FIELD_LIMITS = {
  name: 200,
  email: 320,
  phone: 30,
  city: 100,
  state: 100,
  qualification: 100,
  source: 50,
  experience: 500,
  message: 2000,
  counsellorMessage: 1000,
} as const;

export interface EnquiryFormValues {
  name: string;
  email: string;
  phone: string;
  message: string;
  collegeId: string;
  courseId: string;
}

export interface CallbackFormValues {
  name: string;
  phone: string;
  preferredTime: string;
  message: string;
}

export type EnquiryFormErrors = Partial<Record<'name' | 'email' | 'phone' | 'message', string>>;
export type CallbackFormErrors = Partial<Record<'name' | 'phone' | 'preferredTime' | 'message', string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_ALLOWED_REGEX = /^[+]?[\d\s\-().]+$/;

export function validateName(name: string): string | undefined {
  const trimmed = name.trim();
  if (!trimmed) {
    return 'Name is required.';
  }
  if (trimmed.length > FIELD_LIMITS.name) {
    return `Name must be at most ${FIELD_LIMITS.name} characters.`;
  }
  return undefined;
}

export function validateEmail(email: string, required = true): string | undefined {
  const trimmed = email.trim();
  if (!trimmed) {
    return required ? 'Email address is required.' : undefined;
  }
  if (trimmed.length > FIELD_LIMITS.email) {
    return `Email must be at most ${FIELD_LIMITS.email} characters.`;
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Please enter a valid email address.';
  }
  return undefined;
}

export function validatePhone(phone: string): string | undefined {
  const trimmed = phone.trim();
  if (!trimmed) {
    return 'Phone number is required.';
  }
  if (trimmed.length > FIELD_LIMITS.phone) {
    return `Phone number must be at most ${FIELD_LIMITS.phone} characters.`;
  }
  const digitCount = trimmed.replace(/\D/g, '').length;
  if (!PHONE_ALLOWED_REGEX.test(trimmed) || digitCount < 7) {
    return 'Please enter a valid phone number (at least 7 digits).';
  }
  return undefined;
}

export function validateOptionalLength(
  value: string,
  maxLength: number,
  label: string
): string | undefined {
  if (value.trim().length > maxLength) {
    return `${label} must be at most ${maxLength} characters.`;
  }
  return undefined;
}

export function validateMessage(message: string, required: boolean, max: number = FIELD_LIMITS.message): string | undefined {
  const trimmed = message.trim();
  if (required && !trimmed) {
    return 'Message is required.';
  }
  if (message.length > max) {
    return `Message must be at most ${max} characters.`;
  }
  return undefined;
}

export function validateEnquiryForm(values: EnquiryFormValues): EnquiryFormErrors {
  const errors: EnquiryFormErrors = {};
  const nameErr = validateName(values.name);
  const emailErr = validateEmail(values.email, true);
  const phoneErr = validatePhone(values.phone);
  const messageErr = validateMessage(values.message, true);

  if (nameErr) errors.name = nameErr;
  if (emailErr) errors.email = emailErr;
  if (phoneErr) errors.phone = phoneErr;
  if (messageErr) errors.message = messageErr;

  return errors;
}

export function validateCallbackForm(values: CallbackFormValues): CallbackFormErrors {
  const errors: CallbackFormErrors = {};
  const nameErr = validateName(values.name);
  const phoneErr = validatePhone(values.phone);
  const messageErr = validateMessage(values.message, false);

  if (nameErr) errors.name = nameErr;
  if (phoneErr) errors.phone = phoneErr;
  if (!values.preferredTime.trim()) {
    errors.preferredTime = 'Please select a preferred callback time.';
  }
  if (messageErr) errors.message = messageErr;

  return errors;
}
