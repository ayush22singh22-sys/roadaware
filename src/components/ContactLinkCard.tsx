import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { ContactEntry } from '../data/contact';
import { BrandIcon } from './BrandIcon';

interface ContactLinkCardProps {
  entry: ContactEntry;
}

export const ContactLinkCard: React.FC<ContactLinkCardProps> = ({ entry }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!entry.copyValue) return;
    try {
      await navigator.clipboard.writeText(entry.copyValue);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="group flex items-center justify-between gap-2.5 rounded-xl border border-[#DCE8D8] bg-white p-4 text-[#0E273C] shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md focus-within:ring-2 focus-within:ring-[#3D7A37] focus-within:ring-offset-2 focus-within:ring-offset-[#1F4D2B]">
      <a
        href={entry.href}
        aria-label={entry.ariaLabel}
        title={entry.tooltip}
        draggable={false}
        {...(entry.external
          ? { target: '_blank', rel: 'noopener noreferrer' }
          : {})}
        className="flex min-w-0 flex-1 items-center gap-3.5 focus-visible:outline-none"
      >
        {/* Round Brand-Icon Badge */}
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#DCE8D8] bg-[#F3F8F1]">
          <BrandIcon brand={entry.id} className="h-4 w-4" />
        </span>

        {/* Label + Value / Handle */}
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] font-semibold uppercase tracking-wide text-[#475569]">
            {entry.label}
          </span>
          <span
            className={`mt-0.5 block truncate text-sm font-semibold text-[#0E273C] ${
              entry.isPhone || entry.copyValue ? 'select-text' : ''
            }`}
          >
            {entry.value}
          </span>
        </span>
      </a>

      {/* Actions on Right: inline Copy button (for Email card) + ArrowUpRight indicator */}
      <div className="flex items-center gap-1.5 shrink-0">
        {entry.copyValue && (
          <button
            type="button"
            onClick={handleCopy}
            aria-label={copied ? 'Email copied' : `Copy ${entry.copyValue}`}
            title={copied ? 'Copied' : 'Copy email'}
            className="inline-flex h-8 items-center gap-1 rounded-md border border-[#DCE8D8] bg-[#F3F8F1] px-2 text-[11px] font-semibold text-[#0E273C] hover:bg-[#E6F1E3] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3D7A37]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#3D7A37]" aria-hidden="true" />
                <span className="text-[#3D7A37]">Copied</span>
              </>
            ) : (
              <Copy className="h-3.5 w-3.5 text-[#334155]" aria-hidden="true" />
            )}
          </button>
        )}

        <ArrowUpRight
          className="h-4 w-4 text-[#64748B] group-hover:text-[#3D7A37] transition-colors shrink-0"
          aria-hidden="true"
        />
      </div>
    </div>
  );
};
