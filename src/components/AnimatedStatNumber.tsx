import React, { useEffect, useRef, useState } from 'react';

interface AnimatedStatNumberProps {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  indianFormat?: boolean;
}

export const AnimatedStatNumber: React.FC<AnimatedStatNumberProps> = ({
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  indianFormat = false,
}) => {
  const [display, setDisplay] = useState<number>(value);
  const hasAnimatedRef = useRef(false);
  const elRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = elRef.current;
    if (!node) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) {
      setDisplay(value);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimatedRef.current) {
            hasAnimatedRef.current = true;
            const durationMs = 950;
            const start = performance.now();
            const step = (now: number) => {
              const progress = Math.min((now - start) / durationMs, 1);
              const eased = 1 - Math.pow(1 - progress, 3);
              setDisplay(value * eased);
              if (progress < 1) {
                requestAnimationFrame(step);
              } else {
                setDisplay(value);
              }
            };
            requestAnimationFrame(step);
          }
        });
      },
      { threshold: 0.25 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [value]);

  const formatted = indianFormat
    ? Math.round(display).toLocaleString('en-IN')
    : decimals > 0
      ? display.toFixed(decimals)
      : Math.round(display).toString();

  return (
    <span ref={elRef} className="tabular-nums">
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};
