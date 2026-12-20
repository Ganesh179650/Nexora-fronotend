import { cn } from '@/lib/utils';
import { Hexagon } from 'lucide-react';

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span className="relative flex h-9 w-9 items-center justify-center">
        <Hexagon className="absolute h-9 w-9 text-primary" strokeWidth={1.5} />
        <Hexagon className="absolute h-5 w-5 text-accent" strokeWidth={2} />
      </span>
      {!compact && (
        <span className="font-heading text-xl font-bold tracking-tight text-foreground">
          NEXORA<span className="text-primary"> AI</span>
        </span>
      )}
    </span>
  );
}
