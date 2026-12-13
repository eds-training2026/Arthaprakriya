import React from 'react';
import { PhoneCall } from 'lucide-react';
import { isValidPhone, useSiteSettings } from '../../hooks/useSiteSettings';

export const FloatingContactButtons: React.FC = () => {
  const { settings } = useSiteSettings();
  const hasValidWhatsapp = isValidPhone(settings.whatsapp_number);
  const hasValidPhone = isValidPhone(settings.support_phone);
  const cleanWhatsapp = (settings.whatsapp_number || '').replace(/[^\d]/g, '');
  const cleanPhone = (settings.support_phone || '').replace(/\s+/g, '');

  const handleRequestCallback = () => {
    window.dispatchEvent(new CustomEvent('open-callback-modal'));
  };

  return (
    <div
      className="fixed bottom-4 right-4 z-40 flex items-center gap-2"
      aria-label="Quick contact actions"
    >
      {hasValidPhone ? (
        <a
          href={`tel:${cleanPhone}`}
          aria-label="Call Now"
          title="Call Now"
          className="flex items-center gap-2 px-4 py-2.5 bg-white text-black border border-black hover:bg-[#DC2626] hover:text-white hover:border-[#DC2626] transition-colors min-h-[44px] text-xs font-medium"
        >
          <PhoneCall className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap">Call Now</span>
        </a>
      ) : (
        <button
          type="button"
          onClick={handleRequestCallback}
          aria-label="Request Callback"
          title="Request Callback"
          className="flex items-center gap-2 px-4 py-2.5 bg-white text-black border border-black hover:bg-[#DC2626] hover:text-white hover:border-[#DC2626] transition-colors min-h-[44px] text-xs font-medium"
        >
          <PhoneCall className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap">Call Now</span>
        </button>
      )}

      {hasValidWhatsapp && (
        <a
          href={`https://wa.me/${cleanWhatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          title="Chat on WhatsApp"
          className="flex items-center gap-2 px-4 py-2.5 bg-black text-white border border-black hover:bg-[#DC2626] hover:border-[#DC2626] transition-colors min-h-[44px] text-xs font-medium"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-4 h-4 fill-current shrink-0"
            aria-hidden="true"
          >
            <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.172.109-1.891-.125-.438-.141-1-.328-1.719-.641-3.016-1.297-4.984-4.344-5.141-4.547-.141-.203-1.219-1.625-1.219-3.094 0-1.469.766-2.188 1.047-2.484.266-.297.594-.375.797-.375.203 0 .391.016.563.016.188 0 .422-.063.656.516.25.594.844 2.063.922 2.219.078.156.125.344.016.547-.109.203-.156.328-.313.5-.156.172-.328.391-.469.531-.156.156-.328.328-.141.641.188.313.844 1.391 1.813 2.25 1.25 1.109 2.297 1.453 2.609 1.609.313.156.5.125.688-.078.188-.203.797-.922 1.016-1.234.219-.313.438-.266.734-.156.297.109 1.875.891 2.203 1.047.328.156.547.234.625.375.078.141.078.797-.172 1.5z" />
          </svg>
          <span className="whitespace-nowrap">WhatsApp</span>
        </a>
      )}
    </div>
  );
};
