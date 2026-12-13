import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Scale, X, ArrowRight } from 'lucide-react';
import { useCompare } from '../../context/CompareContext';

export const CompareBar: React.FC = () => {
  const { items, notice, clearNotice, removeCompare, clearCompare } = useCompare();
  const location = useLocation();

  if (
    items.length === 0 &&
    !notice
  ) {
    return null;
  }

  if (
    location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/dashboard') ||
    location.pathname === '/compare'
  ) {
    return null;
  }

  const compareUrl = `/compare?ids=${items.map((i) => encodeURIComponent(i.id)).join(',')}`;

  return (
    <div
      role="region"
      aria-label="College comparison bar"
      className="fixed bottom-16 sm:bottom-4 left-3 right-3 sm:right-auto sm:left-4 z-40 sm:max-w-xl bg-white border-2 border-black p-3 sm:p-4 flex flex-col gap-2.5"
    >
      {notice && (
        <div className="flex items-center justify-between gap-2 text-xs text-[#DC2626] font-semibold bg-[#FEF2F2] border border-[#DC2626] px-2.5 py-1.5">
          <span>{notice}</span>
          <button
            type="button"
            onClick={clearNotice}
            aria-label="Dismiss compare limit message"
            className="p-0.5 hover:text-black shrink-0"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {items.length > 0 && (
        <>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black tabular-nums">
              <Scale className="w-4 h-4 text-[#DC2626] shrink-0" aria-hidden="true" />
              <span>Compare ({items.length}/3)</span>
            </div>
            <button
              type="button"
              onClick={clearCompare}
              className="text-[11px] font-medium text-[#4B5563] underline hover:text-[#DC2626] min-h-[28px]"
            >
              Clear All
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {items.map((c) => (
              <div
                key={c.id}
                className="flex items-center gap-1.5 bg-[#F5F5F5] border border-[#E5E7EB] px-2.5 py-1 text-xs text-black max-w-[180px]"
              >
                <span className="truncate font-medium">{c.name}</span>
                <button
                  type="button"
                  onClick={() => removeCompare(c.id)}
                  aria-label={`Remove ${c.name} from compare`}
                  className="text-[#4B5563] hover:text-[#DC2626] shrink-0"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="text-[11px] text-[#4B5563]">
              {items.length < 2 ? 'Select at least 2 colleges to compare' : 'Ready to compare side-by-side'}
            </span>
            <Link
              to={compareUrl}
              className="button text-xs py-2 px-4 min-h-[40px] whitespace-nowrap shrink-0"
            >
              <span>Compare Now</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </>
      )}
    </div>
  );
};
