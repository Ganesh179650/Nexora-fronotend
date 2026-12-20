'use client';

import * as React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'framer-motion';
import { CustomCursor } from '@/components/effects/CustomCursor';
import { ClickRippleLayer } from '@/components/effects/ClickRipple';
import { SuccessBurstLayer } from '@/components/effects/SuccessBurst';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (failureCount, error) => {
        const status = (error as { status?: number }).status;
        if (status === 401 || status === 403 || status === 404) return false;
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
    },
  },
});

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        {children}
        <CustomCursor />
        <ClickRippleLayer />
        <SuccessBurstLayer />
      </MotionConfig>
    </QueryClientProvider>
  );
}
