'use client';

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
  PieChart, Pie, Cell, LineChart, Line,
} from 'recharts';
import { analyticsApi } from '@/services/api';
import { PageHeader, EmptyState, ErrorState, KpiSkeletonGrid } from '@/components/shared/states';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ChartSkeleton } from '@/components/ui/skeleton';
import { statusLabel, formatDate } from '@/lib/utils';
import type { ProjectStatus, Priority } from '@/types';

const COLORS = ['#0F766E', '#7C5CFC', '#22D3EE', '#f59e0b', '#10b981', '#94a3b8', '#ef4444'];
const STATUS_COLOR: Record<string, string> = { planned: '#94a3b8', active: '#0F766E', on_hold: '#f59e0b', completed: '#10b981', todo: '#94a3b8', in_progress: '#0F766E' };
const PRIORITY_COLOR: Record<string, string> = { low: '#94a3b8', medium: '#7C5CFC', high: '#f59e0b', urgent: '#ef4444' };

function ChartCard({ title, subtitle, children, loading, empty }: {
  title: string; subtitle?: string; children: React.ReactNode; loading?: boolean; empty?: boolean;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
      </CardHeader>
      <CardContent>
        {loading ? <ChartSkeleton /> : empty ? <EmptyState title="No data yet" description="Data will appear here once you have projects and tasks." /> : children}
      </CardContent>
    </Card>
  );
}

export default function AnalyticsPage() {
  const overview = useQuery({ queryKey: ['analytics', 'overview'], queryFn: analyticsApi.overview });
  const projects = useQuery({ queryKey: ['analytics', 'projects'], queryFn: analyticsApi.projects });
  const tasks = useQuery({ queryKey: ['analytics', 'tasks'], queryFn: analyticsApi.tasks });
  const trends = useQuery({ queryKey: ['analytics', 'trends'], queryFn: analyticsApi.trends });

  const loading = overview.isLoading || tasks.isLoading || trends.isLoading;
  const error = overview.isError || tasks.isError || trends.isError;

  if (error) return <div><PageHeader title="Analytics" /><ErrorState onRetry={() => { overview.refetch(); tasks.refetch(); trends.refetch(); }} /></div>;

  const taskStatusData = (tasks.data?.statusDistribution ?? []).map((d) => ({ name: statusLabel(d.status ?? ''), value: d.count }));
  const projectStatusData = (trends.data?.projectStatus ?? []).map((d) => ({ name: statusLabel(d.status ?? ''), value: d.count }));
  const priorityData = (tasks.data?.priorityDistribution ?? []).map((d) => ({ name: statusLabel(d.priority ?? ''), value: d.count }));
  const weeklyData = (trends.data?.completionTrends ?? []).map((d) => ({ name: d.weekStart ? formatDate(d.weekStart) : '', completed: d.completed ?? 0 }));
  const monthlyData = (tasks.data?.activityTrends ?? []).map((d) => ({ name: d.month ?? '', created: d.created ?? 0, completed: d.completed ?? 0 }));
  const perfData = (projects.data ?? []).slice(0, 8).map((p) => ({ name: p.name.length > 22 ? p.name.slice(0, 22) + '…' : p.name, progress: p.progress, rate: p.taskCompletionRate }));

  const o = overview.data;

  return (
    <div className="space-y-6">
      <PageHeader title="Analytics" description="Insights computed from your real project and task data" />

      {loading ? (
        <KpiSkeletonGrid />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
          {[
            { label: 'Projects', value: o?.totalProjects ?? 0 },
            { label: 'Active', value: o?.activeProjects ?? 0 },
            { label: 'Tasks', value: o?.totalTasks ?? 0 },
            { label: 'Completed', value: o?.completedTasks ?? 0 },
            { label: 'Completion', value: `${o?.taskCompletionRate ?? 0}%` },
            { label: 'Overdue', value: o?.overdueTasks ?? 0 },
          ].map((k) => (
            <Card key={k.label} className="p-4 text-center">
              <p className="font-heading text-2xl font-bold">{k.value}</p>
              <p className="text-xs text-muted-foreground">{k.label}</p>
            </Card>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartCard title="Task status distribution" loading={tasks.isLoading} empty={taskStatusData.every((d) => d.value === 0)}>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={taskStatusData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3}>
                  {taskStatusData.map((d, i) => <Cell key={i} fill={STATUS_COLOR[d.name.toLowerCase().replace(/ /g, '_')] ?? COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Project status distribution" loading={trends.isLoading} empty={projectStatusData.every((d) => d.value === 0)}>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={projectStatusData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3}>
                  {projectStatusData.map((d, i) => <Cell key={i} fill={STATUS_COLOR[d.name.toLowerCase().replace(/ /g, '_')] ?? COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Weekly completions" subtitle="Tasks completed per week" loading={trends.isLoading} empty={weeklyData.every((d) => d.completed === 0)}>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                <Line type="monotone" dataKey="completed" stroke="#0F766E" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Created vs completed" subtitle="Monthly task activity" loading={tasks.isLoading} empty={monthlyData.every((d) => d.created === 0 && d.completed === 0)}>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} cursor={{ fill: 'hsl(var(--muted))' }} />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="created" fill="#94a3b8" radius={[4, 4, 0, 0]} name="Created" />
                <Bar dataKey="completed" fill="#10b981" radius={[4, 4, 0, 0]} name="Completed" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Priority distribution" subtitle="Projects + tasks by priority" loading={tasks.isLoading} empty={priorityData.every((d) => d.value === 0)}>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priorityData} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                <XAxis type="number" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" allowDecimals={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" width={70} />
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} cursor={{ fill: 'hsl(var(--muted))' }} />
                <Bar dataKey="value" radius={[0, 6, 6, 0]} name="Count">
                  {priorityData.map((d, i) => <Cell key={i} fill={PRIORITY_COLOR[d.name.toLowerCase()] ?? COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Project performance" subtitle="Progress vs task completion rate" loading={projects.isLoading} empty={perfData.length === 0}>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={perfData} margin={{ top: 10, right: 10, left: -20, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 9 }} stroke="hsl(var(--muted-foreground))" interval={0} angle={-20} textAnchor="end" height={50} />
                <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} cursor={{ fill: 'hsl(var(--muted))' }} />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="progress" fill="#0F766E" radius={[4, 4, 0, 0]} name="Progress %" />
                <Bar dataKey="rate" fill="#22D3EE" radius={[4, 4, 0, 0]} name="Task rate %" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Project performance table */}
      <Card>
        <CardHeader><CardTitle className="text-base">Project performance detail</CardTitle></CardHeader>
        <CardContent>
          {projects.isLoading ? (
            <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-10 animate-pulse rounded bg-muted" />)}</div>
          ) : (projects.data ?? []).length === 0 ? (
            <EmptyState title="No projects" description="Create projects to see performance metrics." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <th className="px-3 py-2 font-medium">Project</th>
                    <th className="px-3 py-2 font-medium">Status</th>
                    <th className="px-3 py-2 font-medium">Priority</th>
                    <th className="px-3 py-2 font-medium">Progress</th>
                    <th className="px-3 py-2 font-medium">Tasks</th>
                    <th className="px-3 py-2 font-medium">Completion</th>
                    <th className="px-3 py-2 font-medium">Due</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {(projects.data ?? []).map((p) => (
                    <tr key={p.id} className="hover:bg-muted/40">
                      <td className="px-3 py-2.5 font-medium">{p.name}</td>
                      <td className="px-3 py-2.5"><Badge variant={p.status === 'completed' ? 'success' : p.status === 'active' ? 'default' : 'muted'}>{statusLabel(p.status as ProjectStatus)}</Badge></td>
                      <td className="px-3 py-2.5"><Badge variant="outline">{statusLabel(p.priority as Priority)}</Badge></td>
                      <td className="px-3 py-2.5">{p.progress}%</td>
                      <td className="px-3 py-2.5">{p.completedTasks}/{p.totalTasks}</td>
                      <td className="px-3 py-2.5">{p.taskCompletionRate}%</td>
                      <td className="px-3 py-2.5 text-muted-foreground">{formatDate(p.dueDate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
