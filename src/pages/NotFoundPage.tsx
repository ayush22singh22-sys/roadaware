import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';

export const NotFoundPage: React.FC = () => {
  return (
    <>
      <SeoHead
        title="Page Not Found — RoadAware"
        description="The requested RoadAware page could not be found. Return to Home or explore the 3D Highway Corridor Simulator."
        path="/404"
        noIndex
      />
      <section className="ra-section-py bg-white">
      <div className="ra-container flex flex-col items-center text-center">
        <span className="rounded-md border border-[#DCE8D8] bg-[#F3F8F1] px-3 py-1 font-mono text-xs font-semibold text-[#3D7A37]">
          404 · Route Not Found
        </span>
        <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-[#0E273C] sm:text-4xl">
          This stretch of the site does not exist
        </h1>
        <p className="mt-3 max-w-md text-sm sm:text-base leading-relaxed text-[#334155]">
          The page you requested may have moved into one of our dedicated sections. Head back to Home or open the 3D Simulator directly.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg bg-[#3D7A37] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2F6A2A] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3D7A37]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
          <Link
            to="/technology#simulator"
            className="inline-flex items-center gap-2 rounded-lg border border-[#3D7A37] bg-white px-5 py-2.5 text-sm font-semibold text-[#3D7A37] hover:bg-[#F3F8F1] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3D7A37]"
          >
            <span>Open 3D Simulator</span>
          </Link>
        </div>
      </div>
    </section>
    </>
  );
};
