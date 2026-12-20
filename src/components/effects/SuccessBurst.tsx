'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * SuccessBurst — particle burst + drawn checkmark for success moments
 * (task completed, project created, form success).
 *
 * Usage: `emitSuccessBurst()` anywhere → particles fly from viewport center
 * (or pass x/y). Render `<SuccessBurstLayer />` once at the root.
 * Skipped entirely for prefers-reduced-motion.
 */

interface Burst { id: number; x: number; y: number; particles: Particle[] }
let burstId = 0;

const COLORS = ['#6366f1', '#06b6d4', '#14b8a6'];

export function emitSuccessBurst(x?: number, y?: number) {
  const px = x ?? window.innerWidth / 2;
  const py = y ?? window.innerHeight / 2;
  window.dispatchEvent(new CustomEvent('nexora:burst', { detail: { x: px, y: py } }));
}

interface Particle { id: number; angle: number; dist: number; size: number; color: string; delay: number }

function makeParticles(): Particle[] {
  const n = 10 + Math.floor(Math.random() * 5); // 10–14
  return Array.from({ length: n }, (_, i) => ({
    id: i,
    angle: (Math.PI * 2 * i) / n + Math.random() * 0.5,
    dist: 40 + Math.random() * 60,
    size: 3 + Math.random() * 4,
    color: COLORS[i % COLORS.length],
    delay: Math.random() * 0.05,
  }));
}

export function SuccessBurstLayer() {
  const [bursts, setBursts] = React.useState<Burst[]>([]);

  React.useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const onBurst = (e: Event) => {
      const { x, y } = (e as CustomEvent).detail as { x: number; y: number };
      const id = ++burstId;
      setBursts((b) => [...b.slice(-3), { id, x, y, particles: makeParticles() }]);
      setTimeout(() => setBursts((b) => b.filter((p) => p.id !== id)), 900);
    };
    window.addEventListener('nexora:burst', onBurst);
    return () => window.removeEventListener('nexora:burst', onBurst);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999]" aria-hidden="true">
      <AnimatePresence>
        {bursts.map((b) => (
          <div key={b.id} className="absolute" style={{ left: b.x, top: b.y }}>
            {/* drawn checkmark */}
            <motion.svg
              width="48" height="48" viewBox="0 0 48 48"
              className="absolute -left-6 -top-6"
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: [0, 1, 1, 0] }}
              transition={{ duration: 0.7, times: [0, 0.15, 0.8, 1] }}
            >
              <motion.path
                d="M10 26 L20 36 L38 14"
                fill="none" stroke="#34d399" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"
                strokeDasharray="44"
                initial={{ strokeDashoffset: 44 }}
                animate={{ strokeDashoffset: 0 }}
                transition={{ duration: 0.35, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              />
            </motion.svg>
            {/* particles */}
            {b.particles.map((p) => (
              <motion.span
                key={p.id}
                className="absolute rounded-full"
                style={{
                  width: p.size, height: p.size,
                  background: p.color,
                  boxShadow: `0 0 8px ${p.color}`,
                }}
                initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                animate={{
                  x: Math.cos(p.angle) * p.dist,
                  y: Math.sin(p.angle) * p.dist - 15,
                  opacity: 0,
                  scale: 0.3,
                }}
                transition={{ duration: 0.6, delay: p.delay, ease: [0.22, 1, 0.36, 1] }}
              />
            ))}
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}
