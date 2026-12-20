'use client';

import * as React from 'react';
import { animate } from 'framer-motion';

/**
 * useCountUp — animates a numeric value from 0 to `target` once on mount
 * (and whenever target changes materially). Returns a formatted string.
 */
export function useCountUp(target: number, duration = 0.9, decimals = 0): string {
  const [value, setValue] = React.useState(0);
  const prevRef = React.useRef(0);

  React.useEffect(() => {
    const from = prevRef.current;
    prevRef.current = target;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(target);
      return;
    }
    const controls = animate(from, target, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setValue(v),
    });
    return () => controls.stop();
  }, [target, duration]);

  return value.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/** Parse "74%" / "12" / "3.5" → number, used by KPI cards. */
export function parseMetric(value: string): number | null {
  const m = value.trim().match(/^-?\d+(\.\d+)?/);
  return m ? parseFloat(m[0]) : null;
}
