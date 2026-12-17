import React from 'react';
import { PageHeader } from '../components/PageHeader';
import { SimulatorLazySection } from '../components/SimulatorLazySection';
import { ArchitectureStackDiagram } from '../components/ArchitectureStackDiagram';
import { DispatchMatrixSection } from '../components/DispatchMatrixSection';
import { CorridorPlanner } from '../components/CorridorPlanner';
import { OPERATING_PRINCIPLE_STRING } from '../data/roadawareData';
import { SeoHead } from '../components/SeoHead';

export const TechnologyPage: React.FC = () => {
  return (
    <>
      <SeoHead
        title="Technology & 3D Simulator — RoadAware"
        description="Explore RoadAware's interactive 3D Virtual Block Signaling twin, multi-layer median stack, corridor planner, and ~1-second dispatch."
        path="/technology"
      />
      <PageHeader
        breadcrumb="Technology"
        title="Highway Intelligence Architecture"
        description="Inspect the 360° two-faced median corridor simulator, multi-layer hardware and software stack, and ~1-second authority routing."
      />

      {/* Interactive 3D Highway Simulator */}
      <section id="simulator" className="ra-section-py bg-white border-b border-[#DCE8D8]">
        <div className="ra-container">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#3D7A37]">
                Interactive 3D Corridor Twin
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0E273C] sm:text-3xl">
                Virtual Block Signaling for Highways
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#334155] shrink-0">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#22C55E]" />
                <span>Green · Proceed</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#FFB020]" />
                <span>Single / Double Yellow · Caution</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#E5383B]" />
                <span>Red · Stop / Danger</span>
              </span>
            </div>
          </div>

          <div className="mt-6">
            <SimulatorLazySection />
          </div>

          <p className="mt-3 text-xs text-[#64748B]">
            Concept simulation, not live-road recording. Live-road field validation is pending.
          </p>
        </div>
      </section>

      {/* How It Works: Multi-Layer Stack + 5-Stage Line + Collapsed Planner */}
      <section id="how-it-works" className="bg-[#F3F8F1] ra-section-py border-b border-[#DCE8D8]">
        <div className="ra-container space-y-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#3D7A37]">
                How It Works
              </p>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#0E273C] sm:text-3xl [text-wrap:balance]">
                Multi-Layer Median Stack
              </h2>
              <div className="rounded-lg border border-[#DCE8D8] bg-white px-4 py-3 font-mono text-xs font-semibold text-[#0E273C]">
                {OPERATING_PRINCIPLE_STRING}
              </div>
              <p className="text-sm font-medium text-[#334155]">
                1 km standard · 300 m in Wildlife and Ghat zones
              </p>
            </div>

            <div className="lg:col-span-7">
              <ArchitectureStackDiagram />
            </div>
          </div>

          <CorridorPlanner />
        </div>
      </section>

      {/* Authority Dispatch Routing Table */}
      <DispatchMatrixSection />
    </>
  );
};
