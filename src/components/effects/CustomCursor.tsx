'use client';

import * as React from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

/**
 * CustomCursor — desktop fine-pointer only.
 *  - 8px dot tracks the pointer exactly; 36px ring follows with spring lag.
 *  - Ring grows + turns cyan over interactive elements ([data-cursor] or
 *    a/button/[role=button]/.glow-card/.card).
 *  - Elements with `data-cursor-label="View"` show a text label in the ring.
 *  - Ring shrinks while pressed; becomes a thin bar over text inputs.
 *  - mix-blend-difference for visibility on any background.
 *  - Disabled on touch devices and prefers-reduced-motion.
 */

const INTERACTIVE = 'a, button, [role="button"], [role="link"], .glow-card, select, summary, [data-cursor]';

export function CustomCursor() {
  const [enabled, setEnabled] = React.useState(false);
  const [mode, setMode] = React.useState<'default' | 'hover' | 'press' | 'input' | 'hidden'>('default');
  const [label, setLabel] = React.useState('');
  const [pos, setPos] = React.useState({ x: -100, y: -100 });

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { stiffness: 300, damping: 28, mass: 0.6 });
  const ringY = useSpring(y, { stiffness: 300, damping: 28, mass: 0.6 });

  React.useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return;
    setEnabled(true);
    document.documentElement.classList.add('has-custom-cursor');

    const onMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      x.set(e.clientX);
      y.set(e.clientY);
      const t = e.target as HTMLElement | null;
      if (!t) return;
      if (t.closest('input, textarea, [contenteditable="true"]')) {
        setMode('input');
        setLabel('');
        return;
      }
      const interactive = t.closest(INTERACTIVE);
      if (interactive) {
        setMode('hover');
        setLabel(interactive.getAttribute('data-cursor-label') ?? '');
      } else {
        setMode('default');
        setLabel('');
      }
    };
    const onDown = () => setMode((m) => (m === 'input' ? 'input' : 'press'));
    const onUp = () =>
      setMode((m) => {
        if (m === 'press') return 'default';
        return m;
      });
    const onLeave = () => setMode('hidden');
    const onEnter = () => setMode('default');

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    document.documentElement.addEventListener('mouseleave', onLeave);
    document.documentElement.addEventListener('mouseenter', onEnter);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      document.documentElement.removeEventListener('mouseenter', onEnter);
      document.documentElement.classList.remove('has-custom-cursor');
    };
  }, [x, y]);

  if (!enabled || mode === 'hidden') return null;

  const ringSize = mode === 'hover' ? (label ? 56 : 44) : mode === 'press' ? 24 : 36;
  const dotOpacity = mode === 'input' ? 0 : 1;

  return (
    <div className="pointer-events-none fixed inset-0 z-[9998]" aria-hidden="true">
      {/* trailing ring */}
      <motion.div
        className="absolute left-0 top-0 flex items-center justify-center rounded-full border border-cyan-300 mix-blend-difference"
        style={{ x: ringX, y: ringY, translateX: '-50%', translateY: '-50%' }}
        animate={{
          width: ringSize,
          height: ringSize,
          opacity: mode === 'input' ? 0 : 0.9,
          backgroundColor: mode === 'hover' ? 'rgba(6,182,212,0.12)' : 'rgba(255,255,255,0)',
        }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      >
        {label && mode === 'hover' && (
          <span className="text-[9px] font-semibold uppercase tracking-wide text-cyan-200">
            {label}
          </span>
        )}
      </motion.div>
      {/* dot */}
      <motion.div
        className="absolute left-0 top-0 h-2 w-2 rounded-full bg-white mix-blend-difference"
        style={{ x, y, translateX: '-50%', translateY: '-50%' }}
        animate={{ opacity: dotOpacity, scale: mode === 'press' ? 0.6 : 1 }}
        transition={{ duration: 0.15 }}
      />
      {/* input caret bar */}
      {mode === 'input' && (
        <div
          className="absolute h-5 w-[2px] rounded bg-cyan-300"
          style={{ left: pos.x + 1, top: pos.y - 10 }}
        />
      )}
    </div>
  );
}
