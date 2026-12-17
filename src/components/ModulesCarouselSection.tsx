import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import {
  MODULES_DATA,
  ModuleCategory,
  ModuleStatus,
} from '../data/modules';
import { MedianPlan } from './MedianPlan';
import { PoleElevation } from './PoleElevation';

export type CarouselFilterTabId = 'all' | ModuleCategory;

interface ModulesCarouselSectionProps {
  initialFilter?: CarouselFilterTabId;
  onFilterChange?: (nextFilter: CarouselFilterTabId) => void;
}

const AUTOPLAY_INTERVAL_MS = 6000;
const MANUAL_RESUME_DELAY_MS = 8000;

function getStatusTextClass(status?: ModuleStatus): string {
  if (status === 'Demonstrated') return 'text-[#3D7A37] font-semibold';
  if (status === 'Under development') return 'text-[#B45309] font-semibold';
  if (status === 'Planned') return 'text-slate-600 font-semibold';
  return 'text-[#0E273C] font-semibold';
}

export const ModulesCarouselSection: React.FC<ModulesCarouselSectionProps> = ({
  initialFilter = 'all',
  onFilterChange,
}) => {
  const [filter, setFilter] = useState<CarouselFilterTabId>(initialFilter);
  const [activeIndex, setActiveIndex] = useState<number>(0);

  // Autoplay is ON by default
  const [userPaused, setUserPaused] = useState<boolean>(false);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [isFocusedInside, setIsFocusedInside] = useState<boolean>(false);
  const [isTabHidden, setIsTabHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.visibilityState === 'hidden' : false
  );
  const [isInView, setIsInView] = useState<boolean>(true);
  const [isManualCooldown, setIsManualCooldown] = useState<boolean>(false);
  const [isTouching, setIsTouching] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [progressCycleKey, setProgressCycleKey] = useState<number>(0);

  const sectionRef = useRef<HTMLElement>(null);
  const autoplayTimerRef = useRef<number | null>(null);
  const cooldownTimerRef = useRef<number | null>(null);
  const pointerStartXRef = useRef<number | null>(null);

  useEffect(() => {
    setFilter(initialFilter);
    setActiveIndex(0);
    setIsManualCooldown(false);
    setProgressCycleKey((k) => k + 1);
  }, [initialFilter]);

  const slides = useMemo(
    () =>
      MODULES_DATA.filter((item) =>
        filter === 'all' ? true : item.category === filter
      ),
    [filter]
  );

  // Track prefers-reduced-motion: autoplay still runs, switching from slide to crossfade
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Pause when tab is hidden
  useEffect(() => {
    const handleVisibility = () => {
      setIsTabHidden(document.visibilityState === 'hidden');
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  // Pause when carousel is scrolled off screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsInView(entry.isIntersecting);
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const isRunning =
    !userPaused &&
    !isHovered &&
    !isFocusedInside &&
    !isTabHidden &&
    isInView &&
    !isManualCooldown &&
    !isTouching &&
    slides.length > 1;

  const scheduleCooldown = useCallback(() => {
    if (cooldownTimerRef.current !== null) {
      window.clearTimeout(cooldownTimerRef.current);
      cooldownTimerRef.current = null;
    }
    setIsManualCooldown(true);
    cooldownTimerRef.current = window.setTimeout(() => {
      cooldownTimerRef.current = null;
      setIsManualCooldown(false);
      setProgressCycleKey((k) => k + 1);
    }, MANUAL_RESUME_DELAY_MS);
  }, []);

  // Cleanup cooldown timer on unmount
  useEffect(() => {
    return () => {
      if (cooldownTimerRef.current !== null) {
        window.clearTimeout(cooldownTimerRef.current);
        cooldownTimerRef.current = null;
      }
    };
  }, []);

  // Ref-managed autoplay timer (StrictMode-safe, zero stale closures)
  useEffect(() => {
    if (autoplayTimerRef.current !== null) {
      window.clearInterval(autoplayTimerRef.current);
      autoplayTimerRef.current = null;
    }
    if (!isRunning) return;

    autoplayTimerRef.current = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
      setProgressCycleKey((k) => k + 1);
    }, AUTOPLAY_INTERVAL_MS);

    return () => {
      if (autoplayTimerRef.current !== null) {
        window.clearInterval(autoplayTimerRef.current);
        autoplayTimerRef.current = null;
      }
    };
  }, [isRunning, slides.length]);

  const goToSlideManual = useCallback(
    (idx: number) => {
      const len = slides.length;
      if (len === 0) return;
      const wrapped = ((idx % len) + len) % len;
      setActiveIndex(wrapped);
      setProgressCycleKey((k) => k + 1);
      scheduleCooldown();
    },
    [slides.length, scheduleCooldown]
  );

  const handleFilterChange = (nextFilter: CarouselFilterTabId) => {
    if (cooldownTimerRef.current !== null) {
      window.clearTimeout(cooldownTimerRef.current);
      cooldownTimerRef.current = null;
    }
    setFilter(nextFilter);
    setActiveIndex(0);
    setIsManualCooldown(false);
    setProgressCycleKey((k) => k + 1);
    onFilterChange?.(nextFilter);
  };

  const handleCarouselKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToSlideManual(activeIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToSlideManual(activeIndex - 1);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || e.pointerType === 'pen') {
      setIsTouching(true);
    }
    pointerStartXRef.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsTouching(false);
    if (pointerStartXRef.current === null) return;
    const dx = e.clientX - pointerStartXRef.current;
    pointerStartXRef.current = null;
    if (Math.abs(dx) > 40) {
      goToSlideManual(dx < 0 ? activeIndex + 1 : activeIndex - 1);
    }
  };

  const handlePointerCancel = () => {
    setIsTouching(false);
    pointerStartXRef.current = null;
  };

  const hazardCount = MODULES_DATA.filter((m) => m.category === 'hazard').length;
  const platformCount = MODULES_DATA.filter((m) => m.category === 'platform').length;

  return (
    <section
      ref={sectionRef}
      id="coverage"
      className="bg-white ra-section-py border-b border-[#DCE8D8]"
    >
      <div className="ra-container">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#0E273C] sm:text-4xl [text-wrap:balance]">
              Detection &amp; Platform Coverage
            </h2>
            <p className="mt-2 text-sm sm:text-base leading-relaxed text-slate-600">
              Hazards, median pole elevation, and bench validation modules across standard 1 km and 300 m zones.
            </p>
          </div>

          {/* Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter detection and platform modules"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#DCE8D8] bg-[#F3F8F1] p-1 self-start lg:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'all'}
              onClick={() => handleFilterChange('all')}
              className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === 'all'
                  ? 'bg-[#3D7A37] text-white'
                  : 'text-slate-600 hover:text-[#0E273C]'
              }`}
            >
              All Modules ({MODULES_DATA.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'hazard'}
              onClick={() => handleFilterChange('hazard')}
              className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === 'hazard'
                  ? 'bg-[#3D7A37] text-white'
                  : 'text-slate-600 hover:text-[#0E273C]'
              }`}
            >
              Highway Hazards ({hazardCount})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'platform'}
              onClick={() => handleFilterChange('platform')}
              className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === 'platform'
                  ? 'bg-[#3D7A37] text-white'
                  : 'text-slate-600 hover:text-[#0E273C]'
              }`}
            >
              Platform Stack ({platformCount})
            </button>
          </div>
        </div>
      </div>

      {/* Carousel Viewport (transform: translateX or reduced-motion crossfade — never scrollIntoView) */}
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="RoadAware hazards and platform modules"
        tabIndex={0}
        onKeyDown={handleCarouselKeyDown}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocus={() => setIsFocusedInside(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setIsFocusedInside(false);
          }
        }}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        className="mx-auto mt-7 max-w-7xl px-6 outline-none focus-visible:ring-2 focus-visible:ring-[#3D7A37] focus-visible:ring-offset-4"
      >
        <div className="overflow-hidden rounded-xl border border-[#DCE8D8] bg-[#F3F8F1] shadow-sm">
          {reducedMotion ? (
            /* Crossfade layout for prefers-reduced-motion */
            <div className="grid">
              {slides.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <article
                    key={item.id}
                    aria-hidden={!isActive}
                    className={`col-start-1 row-start-1 transition-opacity duration-500 ${
                      isActive ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none z-0'
                    }`}
                  >
                    <SlideContent item={item} />
                  </article>
                );
              })}
            </div>
          ) : (
            /* Smooth horizontal translateX track */
            <div
              className="flex transition-transform duration-500 ease-out"
              style={{ transform: `translateX(-${activeIndex * 100}%)` }}
            >
              {slides.map((item, idx) => (
                <article
                  key={item.id}
                  aria-hidden={idx !== activeIndex}
                  className="w-full shrink-0"
                >
                  <SlideContent item={item} />
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Carousel Navigation Bar (Prev/Next, Dots with progress fill, Counter, Pause/Play) */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous module slide"
              onClick={() => goToSlideManual(activeIndex - 1)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DCE8D8] bg-white text-[#0E273C] hover:bg-[#F3F8F1] cursor-pointer transition-colors"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Next module slide"
              onClick={() => goToSlideManual(activeIndex + 1)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DCE8D8] bg-white text-[#0E273C] hover:bg-[#F3F8F1] cursor-pointer transition-colors"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="ml-2 font-mono text-xs font-semibold text-[#0E273C] tabular-nums">
              {activeIndex + 1} / {slides.length}
            </span>
          </div>

          {/* Clickable Dots with Live Active Progress Bar */}
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Slide pagination"
          >
            {slides.map((s, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-label={`Go to slide ${idx + 1}: ${s.title}`}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => goToSlideManual(idx)}
                  className={`relative h-2 overflow-hidden rounded-full transition-all cursor-pointer ${
                    isActive ? 'w-9 bg-[#E6F1E3]' : 'w-2 bg-slate-300 hover:bg-slate-400'
                  }`}
                >
                  {isActive && (
                    <span
                      key={`${progressCycleKey}-${isRunning ? 'run' : 'pause'}`}
                      className="absolute inset-0 origin-left rounded-full bg-[#3D7A37]"
                      style={
                        isRunning
                          ? {
                              animation: `carouselProgress ${AUTOPLAY_INTERVAL_MS}ms linear forwards`,
                            }
                          : { transform: 'scaleX(0.25)' }
                      }
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Visible Pause/Play Button (always available, including under prefers-reduced-motion) */}
          <button
            type="button"
            aria-pressed={!userPaused}
            aria-label={userPaused ? 'Resume carousel autoplay' : 'Pause carousel autoplay'}
            onClick={() => {
              setUserPaused((prev) => !prev);
              setIsManualCooldown(false);
              setProgressCycleKey((k) => k + 1);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE8D8] bg-white px-3.5 py-2 text-xs font-semibold text-[#0E273C] hover:bg-[#F3F8F1] cursor-pointer transition-colors"
          >
            {userPaused ? (
              <>
                <Play className="h-3.5 w-3.5 text-[#3D7A37]" aria-hidden="true" />
                <span>Play</span>
              </>
            ) : (
              <>
                <Pause className="h-3.5 w-3.5 text-[#3D7A37]" aria-hidden="true" />
                <span>Pause</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
};

interface SlideContentProps {
  item: (typeof MODULES_DATA)[number];
}

const SlideContent: React.FC<SlideContentProps> = ({ item }) => (
  <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
    <div className="lg:col-span-6 p-4 sm:p-6 flex flex-col justify-center">
      <div className="overflow-hidden rounded-lg border border-[#DCE8D8] bg-white aspect-[16/9]">
        {item.illustration.drawingKind === 'elevation' ? (
          <PoleElevation
            leftFaceState={item.illustration.leftFaceState}
            rightFaceState={item.illustration.rightFaceState}
            alt={item.illustration.alt}
          />
        ) : (
          <MedianPlan
            hazard={item.illustration.hazard}
            hazardSide={item.illustration.hazardSide}
            leftFaceState={item.illustration.leftFaceState}
            rightFaceState={item.illustration.rightFaceState}
            spacingMode={item.illustration.spacingMode}
            alt={item.illustration.alt}
          />
        )}
      </div>
      <p className="mt-2 text-[11px] text-slate-500">
        Concept simulation, not live-road recording. Live-road field validation is pending.
      </p>
    </div>

    <div className="lg:col-span-6 p-5 sm:p-6 lg:pl-2 flex flex-col justify-between">
      <div>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
          <span className="font-medium text-slate-600">{item.categoryLabel}</span>
          <span className="text-slate-300" aria-hidden="true">
            ·
          </span>
          <span className={getStatusTextClass(item.status)}>
            {item.status ?? 'Live concept'}
          </span>
        </div>

        <h3 className="mt-2 font-display text-2xl font-bold text-[#0E273C]">
          {item.title}
        </h3>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
          {item.description}
        </p>
      </div>

      <div className="mt-6 space-y-2.5 border-t border-[#DCE8D8] pt-4 text-xs">
        <div className="flex items-start justify-between gap-4">
          <span className="text-slate-500 shrink-0">Routing / Link</span>
          <span className="font-medium text-[#0E273C] text-right">
            {item.routing}
          </span>
        </div>
        <div className="flex items-start justify-between gap-4">
          <span className="text-slate-500 shrink-0">System Action</span>
          <span className="font-mono text-[11px] font-semibold text-[#3D7A37] text-right">
            {item.action}
          </span>
        </div>
      </div>
    </div>
  </div>
);
