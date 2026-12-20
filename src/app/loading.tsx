'use client';

import { Logo } from '@/components/shared/logo';

export default function GlobalLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-5">
        <Logo />
        <div className="h-1.5 w-44 overflow-hidden rounded-full bg-muted">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-gradient-to-r from-primary to-accent" />
        </div>
        <p className="text-sm text-muted-foreground">Loading NEXORA…</p>
      </div>
    </div>
  );
}
