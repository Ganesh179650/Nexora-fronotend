'use client';

import * as React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, BarChart, Bar, Legend,
} from 'recharts';
import { analyticsApi, activityApi } from '@/services/api';
import { PageHeader, EmptyState, ErrorState, KpiSkeletonGrid } from '@/components/shared/states';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton, ChartSkeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { formatDate, statusLabel, timeAgo } from '@/lib/utils';
import { useCountUp, parseMetric } from '@/hooks/useCountUp';
import {
  FolderKanban, ListChecks, CheckCircle2, Clock, TrendingUp, AlertTriangle,
  ArrowRight, Activity as ActivityIcon, Plus,
} from 'lucide-react';
import { useRouter } from 'next/navigation';

const STATUS_COLORS: Record<string, string> = {
  planned: '#94a3b8', active: '#0F766E', on_hold: '#f59e0b', completed: '#10b981',
};
const TASK_COLORS: Record<string, string> = { todo: '#94a3b8', in_progress: '#0F766E', completed: '#10b981' };
const PRIORITY_COLORS: Record<string, string> = { low: '#94a3b8', medium: '#7C5CFC', high: '#f59e0b', urgent: '#ef4444' };

function CountUpValue({ text }: { text: string }) {
  const num = parseMetric(text);
  const decimals = text.includes('.') ? 1 : 0;
  const animated = useCountUp(num ?? 0, 0.9, decimals);
  if (num === null) return <>{text}</>;
  const suffix = text.replace(/^-?\d+(\.\d+)?/, '');
  return <>{animated}{suffix}</>;
}

function KpiCard({ label, value, sub, icon: Icon, tone = 'primary' }: {
  label: string; value: React.ReactNode; sub?: string; icon: React.ElementType; tone?: string;
}) {
  const display =
    typeof value === 'string' || typeof value === 'number'
      ? <CountUpValue text={String(value)} />
      : value;
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-2 font-heading text-3xl font-bold tracking-tight">{display}</p>
          {sub && <p className="mt-1 text-xs text-muted-foreground">{sub}</p>}
        </div>
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Card>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const overview = useQuery({ queryKey: ['analytics', 'overview'], queryFn: analyticsApi.overview });
  const trends = useQuery({ queryKey: ['analytics', 'trends'], queryFn: analyticsApi.trends });
  const recent = useQuery({ queryKey: ['analytics', 'recent-projects'], queryFn: analyticsApi.recentProjects });
  const deadlines = useQuery({ queryKey: ['analytics', 'deadlines'], queryFn: analyticsApi.upcomingDeadlines });
  const activities = useQuery({ queryKey: ['activities'], queryFn: () => activityApi.list({ limit: 8 }) });

  const loading = overview.isLoading;
  const error = overview.isError;

  if (error) {
    return (
      <div>
        <PageHeader title="Overview" description="Your workspace at a glance" />
        <ErrorState onRetry={() => overview.refetch()} />
      </div>
    );
  }

  const o = overview.data;
  const projectStatusData = (trends.data?.projectStatus ?? []).map((d) => ({ name: statusLabel(d.status ?? ''), value: d.count }));
  const taskTrendData = (trends.data?.completionTrends ?? []).map((d) => ({
    name: d.weekStart ? formatDate(d.weekStart) : '', completed: d.completed ?? 0,
  }));
  const priorityData = (trends.data?.priority ?? []).map((d) => ({ name: statusLabel(d.priority ?? ''), value: d.count }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Overview"
        description="Your workspace at a glance"
        actions={
          <>
            <Button variant="outline" size="sm" asChild><Link href="/dashboard/projects">View projects</Link></Button>
            <Button size="sm" asChild><Link href="/dashboard/projects?new=1"><Plus className="mr-1 h-4 w-4" />New project</Link></Button>
          </>
        }
      />

      {loading ? (
        <KpiSkeletonGrid />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard label="Total Projects" value={o?.totalProjects ?? 0} sub={`${o?.activeProjects ?? 0} active`} icon={FolderKanban} tone="bg-primary/10 text-primary" />
          <KpiCard label="Pending Tasks" value={o?.pendingTasks ?? 0} sub={`${o?.inProgressTasks ?? 0} in progress`} icon={ListChecks} tone="bg-amber-500/10 text-amber-500" />
          <KpiCard label="Completion Rate" value={`${o?.taskCompletionRate ?? 0}%`} sub={`${o?.completedTasks ?? 0} tasks done`} icon={CheckCircle2} tone="bg-emerald-500/10 text-emerald-500" />
          <KpiCard label="Avg. Progress" value={`${o?.averageProjectProgress ?? 0}%`} sub={`${o?.overdueTasks ?? 0} overdue tasks`} icon={TrendingUp} tone="bg-accent/10 text-accent" />
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main chart */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base">Task completion trend</CardTitle>
            <Badge variant="secondary">Weekly</Badge>
          </CardHeader>
          <CardContent>
            {trends.isLoading ? <ChartSkeleton /> : taskTrendData.every((d) => d.completed === 0) ? (
              <EmptyState title="No completed tasks yet" description="Complete tasks to see trends here." />
            ) : (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={taskTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0F766E" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="#0F766E" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                    <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" allowDecimals={false} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))', fontSize: 12 }} />
                    <Area type="monotone" dataKey="completed" stroke="#0F766E" strokeWidth={2} fill="url(#grad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Project status donut */}
        <Card>
          <CardHeader><CardTitle className="text-base">Project status</CardTitle></CardHeader>
          <CardContent>
            {trends.isLoading ? <ChartSkeleton height={220} /> : projectStatusData.every((d) => d.value === 0) ? (
              <EmptyState title="No projects yet" description="Create a project to see distribution." />
            ) : (
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={projectStatusData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={3}>
                      {projectStatusData.map((d, i) => (
                        <Cell key={i} fill={STATUS_COLORS[d.name.toLowerCase().replace(/ /g, '_')] ?? '#7C5CFC'} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                    <Legend iconSize={10} wrapperStyle={{ fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent projects */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base">Recent projects</CardTitle>
            <Link href="/dashboard/projects" className="flex items-center gap-1 text-sm text-primary hover:underline">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {recent.isLoading ? (
              <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
            ) : (recent.data ?? []).length === 0 ? (
              <EmptyState title="No projects yet" description="Create your first project to get started." action={<Button size="sm" asChild><Link href="/dashboard/projects?new=1">New project</Link></Button>} />
            ) : (
              <div className="divide-y">
                {(recent.data ?? []).map((p) => (
                  <Link key={p.id} href={`/dashboard/projects/${p.id}`} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0 hover:bg-muted/40 -mx-2 rounded-lg px-2">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{p.name}</p>
                      <p className="text-xs text-muted-foreground">Due {formatDate(p.dueDate)} · {p.owner || 'Unassigned'}</p>
                    </div>
                    <div className="hidden w-32 sm:block">
                      <div className="mb-1 flex justify-between text-xs text-muted-foreground"><span>Progress</span><span>{p.progress}%</span></div>
                      <Progress value={p.progress} className="h-1.5" />
                    </div>
                    <Badge variant={p.status === 'completed' ? 'success' : p.status === 'active' ? 'default' : p.status === 'on_hold' ? 'warning' : 'muted'}>
                      {statusLabel(p.status)}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Right column */}
        <div className="space-y-6">
          {/* Upcoming deadlines */}
          <Card>
            <CardHeader><CardTitle className="text-base">Upcoming deadlines</CardTitle></CardHeader>
            <CardContent>
              {deadlines.isLoading ? (
                <div className="space-y-3">{[1, 2].map((i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
              ) : (deadlines.data ?? []).length === 0 ? (
                <p className="py-4 text-center text-sm text-muted-foreground">No deadlines in the next 14 days.</p>
              ) : (
                <div className="space-y-3">
                  {(deadlines.data ?? []).slice(0, 5).map((t) => (
                    <div key={t.id} className="flex items-start gap-3">
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-500">
                        <Clock className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{t.title}</p>
                        <p className="text-xs text-muted-foreground">{t.projectName} · {formatDate(t.dueDate)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent activity */}
          <Card>
            <CardHeader className="flex-row items-center gap-2">
              <ActivityIcon className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-base">Recent activity</CardTitle>
            </CardHeader>
            <CardContent>
              {activities.isLoading ? (
                <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-8 w-full" />)}</div>
              ) : (activities.data?.items ?? []).length === 0 ? (
                <p className="py-4 text-center text-sm text-muted-foreground">No activity yet.</p>
              ) : (
                <div className="space-y-3">
                  {(activities.data?.items ?? []).slice(0, 6).map((a) => (
                    <div key={a.id} className="flex gap-3">
                      <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary/60" />
                      <div className="min-w-0">
                        <p className="text-sm leading-snug">{a.message}</p>
                        <p className="text-xs text-muted-foreground">{timeAgo(a.createdAt)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Priority distribution mini */}
          <Card>
            <CardHeader><CardTitle className="text-base">Priority mix</CardTitle></CardHeader>
            <CardContent>
              {trends.isLoading ? <ChartSkeleton height={180} /> : priorityData.every((d) => d.value === 0) ? (
                <p className="py-6 text-center text-sm text-muted-foreground">No data yet.</p>
              ) : (
                <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={priorityData} margin={{ top: 0, right: 0, left: -30, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                      <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" allowDecimals={false} />
                      <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} cursor={{ fill: 'hsl(var(--muted))' }} />
                      <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                        {priorityData.map((d, i) => (
                          <Cell key={i} fill={PRIORITY_COLORS[d.name.toLowerCase()] ?? '#7C5CFC'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {o?.overdueTasks ? null : null}
      {o && o.overdueTasks > 0 && (
        <div className="flex items-center gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm">
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-500" />
          <span>You have <strong>{o.overdueTasks}</strong> overdue task{o.overdueTasks > 1 ? 's' : ''}. <Link href="/dashboard/tasks" className="font-medium text-primary underline">Review tasks</Link></span>
        </div>
      )}
    </div>
  );
}
