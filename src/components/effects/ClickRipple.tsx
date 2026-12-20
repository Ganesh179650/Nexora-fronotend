'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * ClickRipple — global expanding ring at every click point (cyan/indigo).
 * Skipped for reduced-motion users. Rendered once near the root.
 */

interface Ripple { id: number; x: number; y: number }
let rippleId = 0;

export function emitClickRipple(x: number, y: number) {
  window.dispatchEvent(new CustomEvent('nexora:ripple', { detail: { x, y } }));
}

export function ClickRippleLayer() {
  const [ripples, setRipples] = React.useState<Ripple[]>([]);

  React.useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const onClick = (e: MouseEvent) => {
      // Don't ripple on right-click or when clicking inside form controls' drag areas
      if (e.button !== 0) return;
      const id = ++rippleId;
      setRipples((r) => [...r.slice(-8), { id, x: e.clientX, y: e.clientY }]);
      setTimeout(() => setRipples((r) => r.filter((p) => p.id !== id)), 550);
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999]" aria-hidden="true">
      <AnimatePresence>
        {ripples.map((r) => (
          <motion.span
            key={r.id}
            className="absolute h-20 w-20 rounded-full border-2 border-cyan-400/70"
            style={{ left: r.x, top: r.y, x: '-50%', y: '-50%' }}
            initial={{ scale: 0.2, opacity: 0.5 }}
            animate={{ scale: 1, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
