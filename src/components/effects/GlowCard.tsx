'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

/**
 * GlowCard — signature "Dark Aurora Glass" card.
 *
 * Layers:
 *  A) Traveling conic border beam (indigo → cyan → violet, 6s linear).
 *  B) Optional `blink` pulse on the outline (urgent/overdue/unread/featured only).
 *  C) Cursor spotlight via --mx/--my + brighter beam + translateY on hover.
 *
 * Rules enforced here:
 *  - Beam animates only while the card is in the viewport (IntersectionObserver)
 *    and the tab is visible; at most MAX_ACTIVE_BEAMS cards animate at once —
 *    extras render a static gradient outline.
 *  - Browsers without @property support get a static gradient border.
 *  - prefers-reduced-motion is handled in CSS (static outline, blink kept subtle).
 */

const MAX_ACTIVE_BEAMS = 6;
const activeBeams = new Set<string>();
let beamSupported: boolean | null = null;

function supportsAngleProperty() {
  if (beamSupported !== null) return beamSupported;
  beamSupported =
    typeof CSS !== 'undefined' &&
    typeof CSS.registerProperty === 'function' &&
    CSS.supports('background', 'conic-gradient(from var(--angle), red, blue)');
  return beamSupported;
}

interface GlowCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Pulse the outline — use ONLY for urgent/overdue/unread/featured cards. */
  blink?: boolean;
  /** Cursor spotlight + hover beam boost (default true). */
  spotlight?: boolean;
  /** Stronger hover treatment: lift + outer glow. */
  lift?: boolean;
}

export function GlowCard({
  blink = false,
  spotlight = true,
  lift = true,
  className,
  children,
  onMouseMove,
  ...props
}: GlowCardProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const idRef = React.useRef(`glow-${Math.random().toString(36).slice(2)}`);
  const [beam, setBeam] = React.useState<'animate' | 'static' | 'off'>('off');

  // Viewport + tab-visibility gating with a global cap on animated beams.
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!supportsAngleProperty()) {
      setBeam('static');
      return;
    }
    const id = idRef.current;
    let inView = false;
    let visible = !document.hidden;

    const update = () => {
      const want = inView && visible;
      setBeam((prev) => {
        if (want && prev !== 'animate') {
          if (activeBeams.size < MAX_ACTIVE_BEAMS) {
            activeBeams.add(id);
            return 'animate';
          }
          return 'static';
        }
        if (!want && prev === 'animate') {
          activeBeams.delete(id);
          return 'off';
        }
        return prev;
      });
    };

    const io = new IntersectionObserver(
      ([entry]) => { inView = entry.isIntersecting; update(); },
      { threshold: 0.15 },
    );
    io.observe(el);
    const onVis = () => { visible = !document.hidden; update(); };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      activeBeams.delete(id);
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!spotlight || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--mx', `${((e.clientX - rect.left) / rect.width) * 100}%`);
    ref.current.style.setProperty('--my', `${((e.clientY - rect.top) / rect.height) * 100}%`);
    onMouseMove?.(e);
  };

  return (
    <div
      ref={ref}
      data-beam={beam}
      className={cn('glow-card glow-hover', blink && 'blink', className)}
      onMouseMove={handleMouseMove}
      {...props}
    >
      {children}
    </div>
  );
}
