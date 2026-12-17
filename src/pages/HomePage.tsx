import React from 'react';
import { ArrowRight, Compass, Cpu, ShieldAlert, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AnimatedStatNumber } from '../components/AnimatedStatNumber';
import { ProblemSection } from '../components/ProblemSection';
import { ContactUsSection } from '../components/FounderAndContactSection';
import { OPERATING_PRINCIPLE_STRING } from '../data/roadawareData';
import { PROBLEM_STATS } from '../data/siteSectionsData';
import { SeoHead } from '../components/SeoHead';

const TEASER_CARDS = [
  {
    id: 'technology',
    title: 'Technology',
    summary:
      'Explore the 3D median corridor simulator, multi-layer sensing stack, and ~1-second emergency dispatch.',
    to: '/technology',
    icon: <Cpu className="h-5 w-5 text-[#3D7A37]" aria-hidden="true" />,
  },
  {
    id: 'coverage',
    title: 'Coverage',
    summary:
      'Review six active roadway hazards alongside five core hardware, edge AI, mesh, solar, and cloud layers.',
    to: '/coverage',
    icon: <ShieldAlert className="h-5 w-5 text-[#3D7A37]" aria-hidden="true" />,
  },
  {
    id: 'about',
    title: 'About',
    summary:
      'Read the February 2025 origin story from Gwalior, core mission, and current validation status.',
    to: '/about',
    icon: <User className="h-5 w-5 text-[#3D7A37]" aria-hidden="true" />,
  },
] as const;

export const HomePage: React.FC = () => {
  return (
    <>
      <SeoHead
        title="RoadAware — One Step Ahead of Highway Accidents"
        description="Solar-powered two-faced median poles detect highway hazards early, warn approaching lanes via directional LEDs, and route alerts in ~1 second."
        path="/"
      />
      {/* 1. Compact Hero + 3 Highway Stats Strip */}
      <section className="bg-white border-b border-[#DCE8D8]">
        <div className="ra-container py-12 lg:py-16">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold text-[#3D7A37]">
              One step ahead of accidents
            </p>
            <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-[#0E273C] sm:text-5xl lg:text-[50px] lg:leading-[1.08] [text-wrap:balance]">
              One AI System. Every Hazard. Detect, Understand &amp; Warn.
            </h1>
            <p className="mt-4 max-w-[70ch] text-base leading-relaxed text-[#334155] sm:text-lg">
              RoadAware places solar-powered two-faced poles along highway medians to spot hazards early, warn approaching lanes with directional LEDs, and route alerts to the right authority within about 1 second.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3.5">
              <Link
                to="/technology#simulator"
                className="inline-flex items-center gap-2 rounded-lg bg-[#3D7A37] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#2F6A2A] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3D7A37]"
              >
                <span>See the Simulator</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-lg border border-[#3D7A37] bg-white px-5 py-2.5 text-sm font-semibold text-[#3D7A37] hover:bg-[#F3F8F1] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3D7A37]"
              >
                <span>Contact Us</span>
              </Link>
            </div>
          </div>

          {/* 3 Core Highway Stats Strip */}
          <div className="mt-10 grid grid-cols-1 gap-4 border-t border-[#DCE8D8] pt-8 md:grid-cols-3">
            {PROBLEM_STATS.map((stat) => (
              <div
                key={stat.id}
                className="rounded-xl border border-[#DCE8D8] bg-[#F3F8F1] p-5"
              >
                <div className="font-display text-3xl font-extrabold text-[#0E273C] tabular-nums">
                  <AnimatedStatNumber
                    value={stat.value}
                    suffix={stat.suffix}
                    decimals={stat.decimals}
                    indianFormat={stat.indianFormat}
                  />
                </div>
                <div className="mt-1.5 text-sm font-bold text-[#0E273C]">
                  {stat.label}
                </div>
                <p className="mt-0.5 text-xs text-[#334155]">
                  {stat.subtext}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Compact 4-Hazards Row */}
      <ProblemSection />

      {/* 3. Operating Principle & Spacing Strip + 3 Teaser Cards */}
      <section className="ra-section-py bg-white border-b border-[#DCE8D8]">
        <div className="ra-container space-y-10">
          <div className="rounded-xl border border-[#DCE8D8] bg-[#F3F8F1] p-5 sm:p-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#3D7A37]">
                Operating Principle
              </p>
              <p className="mt-1 font-mono text-sm sm:text-base font-bold text-[#0E273C]">
                {OPERATING_PRINCIPLE_STRING}
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-lg border border-[#DCE8D8] bg-white px-4 py-2 text-xs sm:text-sm font-medium text-[#334155]">
              <Compass className="h-4 w-4 text-[#3D7A37] shrink-0" aria-hidden="true" />
              <span>1 km standard · 300 m in Wildlife and Ghat zones</span>
            </div>
          </div>

          {/* 3 Concise Teaser Cards */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {TEASER_CARDS.map((card) => (
              <article
                key={card.id}
                className="flex flex-col justify-between rounded-xl border border-[#DCE8D8] bg-white p-6 shadow-xs transition-colors hover:border-[#3D7A37]/60"
              >
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#DCE8D8] bg-[#F3F8F1]">
                    {card.icon}
                  </div>
                  <h2 className="mt-4 font-display text-xl font-bold text-[#0E273C]">
                    {card.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#334155]">
                    {card.summary}
                  </p>
                </div>

                <Link
                  to={card.to}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#3D7A37] hover:text-[#2F6A2A] hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3D7A37]"
                >
                  <span>Learn more</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Compact Contact Us Band */}
      <ContactUsSection />
    </>
  );
};
