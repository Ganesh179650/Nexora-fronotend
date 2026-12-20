'use client';

import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth, useLogout } from '@/hooks/use-auth';
import { notificationsApi } from '@/services/api';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { MobileMenuButton } from './sidebar';
import { Bell, Search, LogOut, User, Settings } from 'lucide-react';
import Link from 'next/link';
import { timeAgo } from '@/lib/utils';
import { toast } from '@/components/shared/toast';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Overview',
  '/dashboard/projects': 'Projects',
  '/dashboard/tasks': 'Tasks',
  '/dashboard/analytics': 'Analytics',
  '/dashboard/reports': 'Reports',
  '/dashboard/assistant': 'AI Assistant',
  '/dashboard/notifications': 'Notifications',
  '/dashboard/settings': 'Settings',
};

export function Topbar({ onMenuClick, onSearchFocus }: { onMenuClick: () => void; onSearchFocus?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const qc = useQueryClient();
  const { data: auth } = useAuth();
  const logout = useLogout();
  const [notifOpen, setNotifOpen] = React.useState(false);

  const { data: notifData } = useQuery({
    queryKey: ['notifications', 'unread'],
    queryFn: () => notificationsApi.list({ limit: 5 }),
    refetchInterval: 60_000,
  });
  const unreadCount = notifData?.unreadCount ?? 0;

  const title = PAGE_TITLES[pathname] ?? 'Dashboard';
  const user = auth?.user;


  return (
    <header className="glass-strong sticky top-0 z-30 flex h-16 items-center gap-3 border-x-0 border-t-0 px-4 backdrop-blur-xl sm:px-6">
      <MobileMenuButton onClick={onMenuClick} />

      <div className="hidden sm:block">
        <h2 className="font-heading text-base font-semibold">{title}</h2>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <button
          onClick={onSearchFocus}
          className="hidden items-center gap-2 rounded-md border border-input bg-muted/50 px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted md:flex"
          aria-label="Search"
        >
          <Search className="h-4 w-4" />
          <span className="hidden lg:inline">Search…</span>
          <kbd className="ml-4 hidden rounded border bg-background px-1.5 text-xs lg:inline">⌘K</kbd>
        </button>

        {/* Notifications */}
        <div className="relative">
          <Button variant="ghost" size="icon" onClick={() => setNotifOpen((o) => !o)} aria-label="Notifications" aria-expanded={notifOpen}>
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </Button>
          {notifOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
              <div className="absolute right-0 z-50 mt-2 w-80 animate-fade-in rounded-xl border bg-popover p-2 shadow-popover">
                <div className="flex items-center justify-between px-3 py-2">
                  <span className="text-sm font-semibold">Notifications</span>
                  <Link href="/dashboard/notifications" onClick={() => setNotifOpen(false)} className="text-xs text-primary hover:underline">
                    View all
                  </Link>
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {(notifData?.notifications ?? []).length === 0 && (
                    <p className="px-3 py-6 text-center text-sm text-muted-foreground">No notifications</p>
                  )}
                  {(notifData?.notifications ?? []).slice(0, 5).map((n: { id: string; title: string; message: string; read: boolean; createdAt: string }) => (
                    <Link
                      key={n.id}
                      href="/dashboard/notifications"
                      onClick={() => setNotifOpen(false)}
                      className="block rounded-lg px-3 py-2 hover:bg-muted"
                    >
                      <p className="flex items-center gap-2 text-sm font-medium">
                        {!n.read && <span className="h-2 w-2 rounded-full bg-primary" />}
                        {n.title}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{n.message}</p>
                      <p className="mt-1 text-[11px] text-muted-foreground/70">{timeAgo(n.createdAt)}</p>
                    </Link>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Profile */}
        <DropdownMenu
          align="right"
          trigger={
            <button className="flex items-center gap-2 rounded-full p-1 hover:bg-muted" aria-label="User menu">
              <Avatar name={user?.name ?? '?'} />
            </button>
          }
        >
          <DropdownMenuLabel>
            <div className="px-1 py-1">
              <p className="text-sm font-semibold text-foreground">{user?.name}</p>
              <p className="text-xs font-normal text-muted-foreground">{user?.email}</p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => router.push('/dashboard/settings')}>
            <User className="h-4 w-4" /> Profile & Settings
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => router.push('/dashboard/settings')}>
            <Settings className="h-4 w-4" /> Preferences
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem destructive onClick={() => logout.mutate()}>
            <LogOut className="h-4 w-4" /> Sign out
          </DropdownMenuItem>
        </DropdownMenu>
      </div>
    </header>
  );
}

export function GlobalSearch({ open, onClose, onNavigate }: { open: boolean; onClose: () => void; onNavigate?: (q: string) => void }) {
  const [q, setQ] = React.useState('');
  React.useEffect(() => {
    if (open) setQ('');
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    if (open) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]" role="dialog" aria-modal="true" aria-label="Global search">
      <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg animate-slide-up rounded-xl border bg-card p-4 shadow-popover">
        <div className="flex items-center gap-2">
          <Search className="h-5 w-5 text-muted-foreground" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && q.trim()) { onNavigate?.(q.trim()); onClose(); } }}
            placeholder="Search projects and tasks…"
            className="flex-1 bg-transparent text-sm outline-none"
            aria-label="Search query"
          />
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Press Enter to search tasks and projects for “{q || '…'}”.
        </p>
      </div>
    </div>
  );
}
