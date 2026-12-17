import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Play, ShieldCheck } from 'lucide-react';

const LazyHighwaySimulator3D = React.lazy(() => import('./HighwaySimulator3D'));

export const SimulatorLazySection: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [isNearViewport, setIsNearViewport] = useState<boolean>(false);
  const [mobileStarted, setMobileStarted] = useState<boolean>(false);

  useEffect(() => {
    const updateViewport = () => {
      setIsMobileViewport(window.innerWidth < 768);
    };
    updateViewport();
    window.addEventListener('resize', updateViewport);
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setIsNearViewport(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: '220px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const shouldMountSimulator = isNearViewport && (!isMobileViewport || mobileStarted);

  return (
    <div ref={containerRef}>
      {shouldMountSimulator ? (
        <Suspense
          fallback={
            <div className="flex h-[70vh] min-h-[420px] max-h-[600px] w-full flex-col items-center justify-center rounded-xl border border-[#DCE8D8] bg-[#E6F1E3] p-6 text-center">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#3D7A37] border-t-transparent" />
              <p className="mt-3 font-display text-sm font-bold text-[#0E273C]">
                Loading 3D Highway Corridor Twin...
              </p>
              <p className="mt-1 text-xs text-[#334155]">
                Preparing two-faced median poles and directional block signals.
              </p>
            </div>
          }
        >
          <LazyHighwaySimulator3D />
        </Suspense>
      ) : isMobileViewport && !mobileStarted ? (
        /* Static lightweight poster on phones until user taps Start 3D Simulator */
        <div className="relative flex min-h-[380px] h-[70vh] max-h-[540px] w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-[#DCE8D8] bg-[#1F4D2B] p-6 text-center text-white shadow-sm">
          {/* Clean Top-Down Stylized Highway Strip Graphic */}
          <svg
            aria-hidden="true"
            viewBox="0 0 360 120"
            className="mb-5 w-full max-w-[300px] rounded-lg border border-[#2F6A3E] bg-[#173D22]"
          >
            <rect x="0" y="20" width="360" height="32" fill="#334155" />
            <rect x="0" y="68" width="360" height="32" fill="#334155" />
            <rect x="0" y="54" width="360" height="12" fill="#1F4D2B" />
            <line
              x1="12"
              y1="36"
              x2="348"
              y2="36"
              stroke="#E2E8F0"
              strokeWidth="1.5"
              strokeDasharray="10 10"
            />
            <line
              x1="12"
              y1="84"
              x2="348"
              y2="84"
              stroke="#E2E8F0"
              strokeWidth="1.5"
              strokeDasharray="10 10"
            />
            <circle cx="80" cy="60" r="5" fill="#22C55E" />
            <circle cx="180" cy="60" r="5" fill="#FFB020" />
            <circle cx="280" cy="60" r="5" fill="#E5383B" />
          </svg>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2F6A3E] bg-[#173D22] px-3 py-1 text-[11px] font-semibold text-[#86EFAC]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>360° Interactive Corridor Twin</span>
          </span>

          <h3 className="mt-3 font-display text-xl font-bold text-white">
            Two-Faced Median Pole Simulator
          </h3>
          <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#DCFCE7]/85">
            Explore Green, Yellow, and Red directional block signaling across Standard, Wildlife, and Ghat stretches.
          </p>

          <button
            type="button"
            onClick={() => {
              setIsNearViewport(true);
              setMobileStarted(true);
            }}
            className="mt-5 inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-[#3D7A37] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#2F6A2A] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            <span>Start 3D Simulator</span>
          </button>
        </div>
      ) : (
        <div className="h-[70vh] min-h-[420px] max-h-[600px] w-full rounded-xl border border-[#DCE8D8] bg-[#E6F1E3]" />
      )}
    </div>
  );
};
