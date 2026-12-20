'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Logo } from '@/components/shared/logo';
import {
  LayoutDashboard, FolderKanban, ListChecks, BarChart3, FileText,
  Bot, Bell, Settings, ChevronLeft, Menu, X,
} from 'lucide-react';

const NAV = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/projects', label: 'Projects', icon: FolderKanban },
  { href: '/dashboard/tasks', label: 'Tasks', icon: ListChecks },
  { href: '/dashboard/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/dashboard/reports', label: 'Reports', icon: FileText },
  { href: '/dashboard/assistant', label: 'Assistant', icon: Bot },
  { href: '/dashboard/notifications', label: 'Notifications', icon: Bell },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
  unreadCount?: number;
}

function NavItems({ collapsed, onNavigate, pillId }: { collapsed: boolean; onNavigate?: () => void; pillId: string }) {
  const pathname = usePathname();
  return (
    <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Main navigation">
      {NAV.map((item) => {
        const active = item.href === '/dashboard'
          ? pathname === '/dashboard'
          : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            title={collapsed ? item.label : undefined}
            className={cn(
              'relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
              active ? 'text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              collapsed && 'justify-center px-2',
            )}
          >
            {active && (
              <motion.span
                layoutId={pillId}
                className="absolute inset-0 rounded-lg bg-primary/10 ring-1 ring-primary/20"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              />
            )}
            <motion.span
              className="relative shrink-0"
              animate={active ? { scale: [1, 1.15, 1] } : { scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <Icon className="h-5 w-5" />
            </motion.span>
            {!collapsed && <span className="relative truncate">{item.label}</span>}
            {!collapsed && item.href === '/dashboard/notifications' && (
              <UnreadBadge />
            )}
          </Link>
        );
      })}
    </nav>
  );
}

function UnreadBadge() {
  return null; // badge rendered in topbar dropdown; sidebar keeps clean
}

export function Sidebar({ collapsed, onToggle, mobileOpen, onMobileClose, unreadCount }: SidebarProps) {
  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden" onClick={onMobileClose} aria-hidden="true" />
      )}

      {/* Mobile drawer */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col glass transition-transform duration-300 lg:hidden',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-16 items-center justify-between border-b px-4">
          <Logo />
          <button onClick={onMobileClose} className="rounded-md p-2 hover:bg-muted" aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        </div>
        <NavItems collapsed={false} onNavigate={onMobileClose} pillId="sidebar-pill-mobile" />
      </aside>

      {/* Desktop sidebar */}
      <aside
        className={cn(
          'glass hidden flex-col transition-[width] duration-300 lg:flex',
          collapsed ? 'w-[72px]' : 'w-64',
        )}
      >
        <div className={cn('flex h-16 items-center border-b px-4', collapsed && 'justify-center px-2')}>
          {collapsed ? <Logo compact /> : <Logo />}
        </div>
        <NavItems collapsed={collapsed} pillId="sidebar-pill" />
        <div className="border-t p-3">
          <button
            onClick={onToggle}
            className="flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <ChevronLeft className={cn('h-4 w-4 transition-transform', collapsed && 'rotate-180')} />
            {!collapsed && <span>Collapse</span>}
          </button>
        </div>
      </aside>
    </>
  );
}

export function MobileMenuButton({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="rounded-md p-2 hover:bg-muted lg:hidden" aria-label="Open menu">
      <Menu className="h-5 w-5" />
    </button>
  );
}
