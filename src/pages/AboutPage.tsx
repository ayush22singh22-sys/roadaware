import React, { useState } from 'react';
import { ChevronDown, ShieldCheck, Target } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { FounderSection } from '../components/FounderAndContactSection';
import { FAQ_ITEMS } from '../data/roadawareData';
import { SeoHead } from '../components/SeoHead';

export const AboutPage: React.FC = () => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  return (
    <>
      <SeoHead
        title="About RoadAware — Founder, Vision & FAQ"
        description="Learn about founder Gyan Sharma, the February 2025 origin story in Gwalior, RoadAware's highway safety vision, and common technical questions."
        path="/about"
      />
      <PageHeader
        breadcrumb="About"
        title="Founder, Vision & FAQ"
        description="Originating from a February 2025 highway incident in Gwalior, RoadAware focuses on proactive median sensing and directional block warnings."
      />

      {/* Founder Profile */}
      <FounderSection />

      {/* Vision & Mission */}
      <section id="vision" className="bg-[#F3F8F1] ra-section-py border-y border-[#DCE8D8]">
        <div className="ra-container">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#3D7A37]">
              Vision &amp; Mission
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0E273C] sm:text-3xl">
              Shifting Highways from Recording to Prevention
            </h2>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2">
            <article className="rounded-xl border border-[#DCE8D8] bg-white p-6">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE8D8] bg-[#F3F8F1]">
                <Target className="h-4 w-4 text-[#3D7A37]" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-[#0E273C]">
                Vision
              </h3>
              <p className="mt-2 max-w-[70ch] text-sm leading-relaxed text-[#334155]">
                Corridors where drivers receive early, unmistakable median light cues long before an unlit animal, stalled truck, or crash comes into headlight range.
              </p>
            </article>

            <article className="rounded-xl border border-[#DCE8D8] bg-white p-6">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE8D8] bg-[#F3F8F1]">
                <ShieldCheck className="h-4 w-4 text-[#3D7A37]" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-[#0E273C]">
                Mission &amp; Validation Honesty
              </h3>
              <p className="mt-2 max-w-[70ch] text-sm leading-relaxed text-[#334155]">
                Build modular solar median poles tested responsibly from bench prototypes to live highway pilot corridors, with clear separation between demonstrated software and pending field trials.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Compact 5-Question Accessible FAQ */}
      <section id="faq" className="bg-white ra-section-py">
        <div className="mx-auto max-w-4xl px-6">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#0E273C] sm:text-3xl text-center">
            Frequently Asked Questions
          </h2>

          <div className="mt-7 divide-y divide-[#DCE8D8] rounded-xl border border-[#DCE8D8] bg-white">
            {FAQ_ITEMS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={faq.question}>
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left hover:bg-[#F3F8F1]/80 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#3D7A37]"
                    >
                      <span className="font-display text-sm sm:text-base font-bold text-[#0E273C]">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#64748B] transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#3D7A37]' : ''
                        }`}
                      />
                    </button>
                  </h3>
                  {isOpen && (
                    <div className="px-6 pb-4 max-w-[70ch] text-sm leading-relaxed text-[#334155]">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
};
