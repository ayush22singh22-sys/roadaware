import React from 'react';
import { AlertTriangle, CloudFog, Trees, Users } from 'lucide-react';
import { PROBLEM_HAZARDS } from '../data/siteSectionsData';

const HAZARD_ICONS = [
  <AlertTriangle key="v" className="h-4 w-4 text-[#E5383B]" />,
  <Trees key="w" className="h-4 w-4 text-[#FF7A1A]" />,
  <Users key="p" className="h-4 w-4 text-[#FF7A1A]" />,
  <CloudFog key="f" className="h-4 w-4 text-[#3D7A37]" />,
];

export const ProblemSection: React.FC = () => {
  return (
    <section id="problem" className="bg-[#F3F8F1] ra-section-py border-b border-[#DCE8D8]">
      <div className="ra-container">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#3D7A37]">
              The Problem
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0E273C] sm:text-3xl">
              Four Highway Hazards Without Advance Warning
            </h2>
          </div>
          <p className="text-sm text-[#334155]">
            An object is not a hazard until position and movement are assessed.
          </p>
        </div>

        {/* One Compact Row of 4 Small Hazard Items */}
        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PROBLEM_HAZARDS.map((item, idx) => (
            <div
              key={item.title}
              className="rounded-xl border border-[#DCE8D8] bg-white p-4 flex items-start gap-3.5"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#DCE8D8] bg-[#F3F8F1] mt-0.5">
                {HAZARD_ICONS[idx]}
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-sm font-bold text-[#0E273C]">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#334155]">
                  {item.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
