import React from 'react';
import { BrandIcon } from './BrandIcon';
import { ContactBrandId } from '../data/contact';

interface IconLinkProps {
  brand: ContactBrandId;
  href: string;
  ariaLabel: string;
  title?: string;
  external?: boolean;
  surface?: 'dark' | 'light';
  className?: string;
}

export const IconLink: React.FC<IconLinkProps> = ({
  brand,
  href,
  ariaLabel,
  title,
  external = false,
  surface = 'dark',
  className = '',
}) => {
  const surfaceStyles =
    surface === 'dark'
      ? 'bg-white border border-white/25 hover:bg-[#F3F8F1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'
      : 'bg-white border border-[#DCE8D8] hover:border-[#3D7A37] hover:bg-[#F3F8F1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3D7A37]';

  return (
    <a
      href={href}
      aria-label={ariaLabel}
      title={title ?? ariaLabel}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={`inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors shrink-0 ${surfaceStyles} ${className}`}
    >
      <BrandIcon brand={brand} className="h-3.5 w-3.5" />
    </a>
  );
};
