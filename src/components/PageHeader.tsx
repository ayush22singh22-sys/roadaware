import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface PageHeaderProps {
  breadcrumb: string;
  title: string;
  description: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  breadcrumb,
  title,
  description,
}) => {
  return (
    <section className="bg-[#F3F8F1] border-b border-[#DCE8D8] py-8 sm:py-10">
      <div className="ra-container">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs font-medium text-[#64748B]"
        >
          <Link
            to="/"
            className="text-[#3D7A37] hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3D7A37]"
          >
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="text-[#334155]" aria-current="page">
            {breadcrumb}
          </span>
        </nav>

        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#0E273C] sm:text-4xl [text-wrap:balance]">
          {title}
        </h1>
        <p className="mt-2 max-w-[70ch] text-sm sm:text-base leading-relaxed text-[#334155]">
          {description}
        </p>
      </div>
    </section>
  );
};
