'use client';

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { reportsApi, projectsApi } from '@/services/api';
import { downloadCsv } from '@/lib/api';
import { PageHeader, EmptyState, ErrorState } from '@/components/shared/states';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { TableSkeleton, ChartSkeleton } from '@/components/ui/skeleton';
import { toast } from '@/components/shared/toast';
import { formatDate, statusLabel } from '@/lib/utils';
import { FileDown, Printer } from 'lucide-react';

type ReportType = 'summary' | 'projects' | 'tasks';

export default function ReportsPage() {
  const [type, setType] = React.useState<ReportType>('summary');
  const [from, setFrom] = React.useState('');
  const [to, setTo] = React.useState('');
  const [projectId, setProjectId] = React.useState('');
  const [exporting, setExporting] = React.useState(false);

  const projects = useQuery({ queryKey: ['projects', 'report-select'], queryFn: () => projectsApi.list({ limit: 100 }) });
  const params = { from: from || undefined, to: to || undefined, projectId: projectId || undefined };

  const summary = useQuery({
    queryKey: ['report', 'summary', params],
    queryFn: () => reportsApi.summary({ from: params.from, to: params.to }),
    enabled: type === 'summary',
  });
  const projectsReport = useQuery({
    queryKey: ['report', 'projects', params],
    queryFn: () => reportsApi.projects({ from: params.from, to: params.to }),
    enabled: type === 'projects',
  });
  const tasksReport = useQuery({
    queryKey: ['report', 'tasks', params],
    queryFn: () => reportsApi.tasks(params),
    enabled: type === 'tasks',
  });

  const activeQuery = type === 'summary' ? summary : type === 'projects' ? projectsReport : tasksReport;

  const handleExport = async () => {
    setExporting(true);
    try {
      const path = type === 'summary' ? '/reports/summary' : type === 'projects' ? '/reports/projects' : '/reports/tasks';
      const q: Record<string, string> = { format: 'csv' };
      if (from) q.from = from;
      if (to) q.to = to;
      if (type === 'tasks' && projectId) q.projectId = projectId;
      await downloadCsv(path, `nexora-${type}-report.csv`, q);
      toast('success', 'Report exported');
    } catch {
      toast('error', 'Export failed');
    } finally {
      setExporting(false);
    }
  };

  const handlePrint = () => window.print();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Generate and export reports from your actual data"
        actions={
          <>
            <Button variant="outline" size="sm" onClick={handlePrint}><Printer className="mr-1 h-4 w-4" />Print</Button>
            <Button size="sm" onClick={handleExport} disabled={exporting}>
              <FileDown className="mr-1 h-4 w-4" />{exporting ? 'Exporting…' : 'Export CSV'}
            </Button>
          </>
        }
      />

      {/* Filters */}
      <Card>
        <CardContent className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2">
            <Label>Report type</Label>
            <Select value={type} onChange={(e) => setType(e.target.value as ReportType)} options={[
              { value: 'summary', label: 'Project summary' },
              { value: 'projects', label: 'Project report' },
              { value: 'tasks', label: 'Task performance' },
            ]} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="from">From date</Label>
            <Input id="from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="to">To date</Label>
            <Input id="to" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Project filter</Label>
            <Select value={projectId} onChange={(e) => setProjectId(e.target.value)}
              options={[{ value: '', label: 'All projects' }, ...(projects.data?.items ?? []).map((p) => ({ value: p.id, label: p.name }))]} />
          </div>
        </CardContent>
      </Card>

      {/* Report content */}
      {activeQuery.isLoading ? (
        type === 'summary' ? <ChartSkeleton height={320} /> : <TableSkeleton rows={6} />
      ) : activeQuery.isError ? (
        <ErrorState onRetry={() => activeQuery.refetch()} />
      ) : type === 'summary' ? (
        <SummaryReport data={summary.data as Record<string, any>} />
      ) : type === 'projects' ? (
        <ProjectsReport data={(projectsReport.data ?? []) as any[]} />
      ) : (
        <TasksReport data={(tasksReport.data ?? []) as any[]} />
      )}
    </div>
  );
}

function SummaryReport({ data }: { data: Record<string, any> }) {
  if (!data || !data.overview) return <EmptyState title="No data" description="Create projects and tasks to generate a summary report." />;
  const o = data.overview;
  const rows: [string, string | number][] = [
    ['Total projects', o.totalProjects],
    ['Active projects', o.activeProjects],
    ['Completed projects', o.completedProjects],
    ['Total tasks', o.totalTasks],
    ['Pending tasks', o.pendingTasks],
    ['Completed tasks', o.completedTasks],
    ['Task completion rate', `${o.taskCompletionRate}%`],
    ['Average project progress', `${o.averageProjectProgress}%`],
    ['Overdue tasks', o.overdueTasks],
    ['Upcoming deadlines (7d)', o.upcomingDeadlines],
  ];
  return (
    <Card className="print:shadow-none">
      <CardHeader>
        <CardTitle className="text-base">Executive summary</CardTitle>
        <p className="text-xs text-muted-foreground">Generated {formatDate(data.generatedAt)} · Range: {data.range?.from ?? 'all'} → {data.range?.to ?? 'all'}</p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {rows.map(([k, v]) => (
            <div key={k} className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">{k}</p>
              <p className="mt-1 font-heading text-xl font-bold">{v}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function ProjectsReport({ data }: { data: any[] }) {
  if (data.length === 0) return <EmptyState title="No projects" description="No projects match the selected filters." />;
  return (
    <Card className="print:shadow-none">
      <CardHeader><CardTitle className="text-base">Project report ({data.length})</CardTitle></CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-4 py-3">Project</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Progress</th><th className="px-4 py-3">Tasks</th><th className="px-4 py-3">Done</th>
                <th className="px-4 py-3">Start</th><th className="px-4 py-3">Due</th><th className="px-4 py-3">Owner</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-medium">{p.name}</td>
                  <td className="px-4 py-3"><Badge variant={p.status === 'completed' ? 'success' : p.status === 'active' ? 'default' : 'muted'}>{statusLabel(p.status)}</Badge></td>
                  <td className="px-4 py-3">{statusLabel(p.priority)}</td>
                  <td className="px-4 py-3">{p.progress}%</td>
                  <td className="px-4 py-3">{p.totalTasks}</td>
                  <td className="px-4 py-3">{p.completedTasks}</td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(p.startDate)}</td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(p.dueDate)}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.owner || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

function TasksReport({ data }: { data: any[] }) {
  if (data.length === 0) return <EmptyState title="No tasks" description="No tasks match the selected filters." />;
  return (
    <Card className="print:shadow-none">
      <CardHeader><CardTitle className="text-base">Task performance report ({data.length})</CardTitle></CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-4 py-3">Task</th><th className="px-4 py-3">Project</th><th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Priority</th><th className="px-4 py-3">Due</th><th className="px-4 py-3">Assignee</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data.map((t) => (
                <tr key={t.id}>
                  <td className="px-4 py-3 font-medium">{t.title}</td>
                  <td className="px-4 py-3 text-muted-foreground">{t.projectName || '—'}</td>
                  <td className="px-4 py-3"><Badge variant={t.status === 'completed' ? 'success' : t.status === 'in_progress' ? 'default' : 'muted'}>{statusLabel(t.status)}</Badge></td>
                  <td className="px-4 py-3">{statusLabel(t.priority)}</td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(t.dueDate)}</td>
                  <td className="px-4 py-3 text-muted-foreground">{t.assignee || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
