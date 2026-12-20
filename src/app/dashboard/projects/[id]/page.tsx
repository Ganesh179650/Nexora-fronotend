'use client';

import * as React from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { projectsApi, tasksApi } from '@/services/api';
import type { Task, TaskStatus } from '@/types';
import { PageHeader, ErrorState } from '@/components/shared/states';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Select } from '@/components/ui/select';
import { toast } from '@/components/shared/toast';
import { formatDate, statusLabel, timeAgo } from '@/lib/utils';
import { ApiError } from '@/lib/api';
import { ArrowLeft, Pencil, Trash2, Plus } from 'lucide-react';
import { TaskFormDialog } from '@/components/tasks/task-form';

const TASK_STATUS_OPTIONS = [
  { value: 'todo', label: 'To Do' }, { value: 'in_progress', label: 'In Progress' }, { value: 'completed', label: 'Completed' },
];

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const [taskDialogOpen, setTaskDialogOpen] = React.useState(false);
  const [editingTask, setEditingTask] = React.useState<Task | null>(null);

  const { data: project, isLoading, isError, refetch } = useQuery({
    queryKey: ['project', id],
    queryFn: () => projectsApi.get(id),
  });

  const updateTaskMut = useMutation({
    mutationFn: ({ taskId, status }: { taskId: string; status: TaskStatus }) => tasksApi.update(taskId, { status }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['project', id] }); qc.invalidateQueries({ queryKey: ['tasks'] }); qc.invalidateQueries({ queryKey: ['analytics'] }); },
    onError: (e) => toast('error', e instanceof ApiError ? e.message : 'Failed to update task'),
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }
  if (isError || !project) {
    return <ErrorState title="Project not found" description="This project may have been deleted." onRetry={() => refetch()} />;
  }

  const tasks = project.tasks ?? [];
  const done = tasks.filter((t) => t.status === 'completed').length;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/dashboard/projects" className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to projects
        </Link>
        <PageHeader
          title={project.name}
          description={project.description || 'No description'}
          actions={
            <>
              <Button variant="outline" size="sm" asChild>
                <Link href={`/dashboard/projects?edit=${project.id}`}><Pencil className="mr-1 h-4 w-4" />Edit</Link>
              </Button>
              <Button size="sm" onClick={() => { setEditingTask(null); setTaskDialogOpen(true); }}>
                <Plus className="mr-1 h-4 w-4" />Add task
              </Button>
            </>
          }
        />
      </div>

      {/* Meta cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Status', value: <Badge variant={project.status === 'completed' ? 'success' : project.status === 'active' ? 'default' : 'muted'}>{statusLabel(project.status)}</Badge> },
          { label: 'Priority', value: <Badge variant={project.priority === 'urgent' ? 'destructive' : project.priority === 'high' ? 'warning' : 'info'}>{statusLabel(project.priority)}</Badge> },
          { label: 'Progress', value: <span className="font-heading text-lg font-bold">{project.progress}%</span> },
          { label: 'Tasks', value: <span className="font-heading text-lg font-bold">{done}/{tasks.length}</span> },
        ].map((m) => (
          <Card key={m.label} className="p-4">
            <p className="text-xs text-muted-foreground">{m.label}</p>
            <div className="mt-1">{m.value}</div>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base">Tasks ({tasks.length})</CardTitle>
            <Button variant="outline" size="sm" onClick={() => { setEditingTask(null); setTaskDialogOpen(true); }}>
              <Plus className="mr-1 h-3.5 w-3.5" />Add task
            </Button>
          </CardHeader>
          <CardContent>
            {tasks.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">No tasks yet. Add the first task for this project.</p>
            ) : (
              <div className="divide-y">
                {tasks.map((t) => (
                  <div key={t.id} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{t.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {t.assignee || 'Unassigned'} · Due {formatDate(t.dueDate)} · {timeAgo(t.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={t.priority === 'urgent' ? 'destructive' : t.priority === 'high' ? 'warning' : 'muted'} className="hidden sm:inline-flex">
                        {statusLabel(t.priority)}
                      </Badge>
                      <Select
                        value={t.status}
                        onChange={(e) => updateTaskMut.mutate({ taskId: t.id, status: e.target.value as TaskStatus })}
                        options={TASK_STATUS_OPTIONS}
                        className="h-8 w-32 text-xs"
                        aria-label={`Status for ${t.title}`}
                      />
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setEditingTask(t); setTaskDialogOpen(true); }} aria-label={`Edit ${t.title}`}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Details</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Owner</span><span>{project.owner || '—'}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Start date</span><span>{formatDate(project.startDate)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Due date</span><span>{formatDate(project.dueDate)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Created</span><span>{formatDate(project.createdAt)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Updated</span><span>{timeAgo(project.updatedAt)}</span></div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Progress</CardTitle></CardHeader>
            <CardContent>
              <Progress value={project.progress} className="h-2.5" />
              <p className="mt-2 text-sm text-muted-foreground">
                {done} of {tasks.length} tasks completed
                {tasks.length > 0 && ` (${Math.round((done / tasks.length) * 100)}%)`}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <TaskFormDialog
        open={taskDialogOpen}
        onOpenChange={setTaskDialogOpen}
        task={editingTask}
        fixedProjectId={project.id}
        onSubmit={async (values) => {
          try {
            if (editingTask) await tasksApi.update(editingTask.id, values);
            else await tasksApi.create({ ...values, projectId: project.id });
            toast('success', editingTask ? 'Task updated' : 'Task created');
            setTaskDialogOpen(false);
            setEditingTask(null);
            qc.invalidateQueries({ queryKey: ['project', id] });
            qc.invalidateQueries({ queryKey: ['tasks'] });
            qc.invalidateQueries({ queryKey: ['analytics'] });
          } catch (e) {
            toast('error', e instanceof ApiError ? e.message : 'Failed to save task');
          }
        }}
      />
    </div>
  );
}
