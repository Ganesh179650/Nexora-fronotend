'use client';

import * as React from 'react';
import { motion } from 'framer-motion';

/**
 * Route transition — 200ms fade + 8px slide-up on every navigation.
 * Mounted once per route segment by the App Router.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
