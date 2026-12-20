'use client';

import * as React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationsApi, activityApi } from '@/services/api';
import type { AppNotification, Activity } from '@/types';
import { PageHeader, EmptyState, ErrorState } from '@/components/shared/states';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { TableSkeleton } from '@/components/ui/skeleton';
import { toast } from '@/components/shared/toast';
import { timeAgo, statusLabel } from '@/lib/utils';
import { ApiError } from '@/lib/api';
import { Bell, CheckCheck, FolderKanban, ListChecks, AlertTriangle, Info, CalendarClock } from 'lucide-react';
import { cn } from '@/lib/utils';

const TYPE_ICON: Record<string, React.ElementType> = {
  deadline: CalendarClock,
  task: ListChecks,
  project: FolderKanban,
  system: Info,
};
const TYPE_COLOR: Record<string, string> = {
  deadline: 'text-amber-500 bg-amber-500/10',
  task: 'text-primary bg-primary/10',
  project: 'text-accent bg-accent/10',
  system: 'text-slate-500 bg-slate-500/10',
};

export default function NotificationsPage() {
  const qc = useQueryClient();
  const [tab, setTab] = React.useState<'all' | 'unread'>('all');

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['notifications', 'page', tab],
    queryFn: () => notificationsApi.list({ limit: 50, unread: tab === 'unread' }),
  });
  const activities = useQuery({ queryKey: ['activities', 'page'], queryFn: () => activityApi.list({ limit: 20 }) });

  const markRead = useMutation({
    mutationFn: (id: string) => notificationsApi.markRead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });
  const markAll = useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['notifications'] }); toast('success', 'All notifications marked as read'); },
    onError: (e) => toast('error', e instanceof ApiError ? e.message : 'Failed'),
  });

  const notifications = data?.notifications ?? [];
  const unreadCount = data?.unreadCount ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description={unreadCount > 0 ? `${unreadCount} unread` : 'You\'re all caught up'}
        actions={
          <Button variant="outline" size="sm" onClick={() => markAll.mutate()} disabled={markAll.isPending || unreadCount === 0}>
            <CheckCheck className="mr-1 h-4 w-4" />Mark all read
          </Button>
        }
      />

      <div className="flex gap-2">
        {(['all', 'unread'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn('rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
              tab === t ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground')}
            aria-pressed={tab === t}
          >
            {t === 'all' ? 'All' : `Unread (${unreadCount})`}
          </button>
        ))}
      </div>

      {isLoading ? (
        <TableSkeleton rows={5} />
      ) : isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : notifications.length === 0 ? (
        <EmptyState
          title={tab === 'unread' ? 'No unread notifications' : 'No notifications'}
          description={tab === 'unread' ? 'Everything has been read.' : 'Notifications about deadlines, tasks and projects will appear here.'}
          icon={<Bell className="h-6 w-6" />}
        />
      ) : (
        <Card>
          <CardContent className="divide-y p-0">
            {notifications.map((n: AppNotification) => {
              const Icon = TYPE_ICON[n.type] ?? Info;
              return (
                <button
                  key={n.id}
                  onClick={() => !n.read && markRead.mutate(n.id)}
                  className={cn('flex w-full items-start gap-4 px-5 py-4 text-left transition-colors hover:bg-muted/50', !n.read && 'bg-primary/[0.03]')}
                >
                  <div className={cn('mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg', TYPE_COLOR[n.type] ?? TYPE_COLOR.system)}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className={cn('text-sm', !n.read ? 'font-semibold' : 'font-medium')}>{n.title}</p>
                      {!n.read && <span className="h-2 w-2 rounded-full bg-primary" aria-label="Unread" />}
                    </div>
                    <p className="mt-0.5 text-sm text-muted-foreground">{n.message}</p>
                    <p className="mt-1 text-xs text-muted-foreground/70">{timeAgo(n.createdAt)}</p>
                  </div>
                  {!n.read && <Badge variant="secondary" className="shrink-0 text-[10px]">New</Badge>}
                </button>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* Activity feed */}
      <Card>
        <CardHeader><CardTitle className="text-base">Recent activity</CardTitle></CardHeader>
        <CardContent>
          {activities.isLoading ? (
            <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-8 animate-pulse rounded bg-muted" />)}</div>
          ) : (activities.data?.items ?? []).length === 0 ? (
            <p className="py-4 text-center text-sm text-muted-foreground">No activity recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {(activities.data?.items ?? []).slice(0, 10).map((a: Activity) => (
                <div key={a.id} className="flex items-center gap-3 text-sm">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary/60" />
                  <span className="flex-1">{a.message}</span>
                  <Badge variant="muted" className="text-[10px]">{statusLabel(a.type)}</Badge>
                  <span className="w-16 shrink-0 text-right text-xs text-muted-foreground">{timeAgo(a.createdAt)}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
