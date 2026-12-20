'use client';

import * as React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tasksApi, projectsApi } from '@/services/api';
import type { Task, TaskStatus, Project } from '@/types';
import { PageHeader, EmptyState, ErrorState } from '@/components/shared/states';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { TableSkeleton } from '@/components/ui/skeleton';
import { SortSelect } from '@/components/ui/dropdown-menu';
import { TaskFormDialog } from '@/components/tasks/task-form';
import { toast } from '@/components/shared/toast';
import { formatDate, statusLabel } from '@/lib/utils';
import { useDebounce } from '@/hooks/use-debounce';
import { ApiError } from '@/lib/api';
import { Plus, Search, LayoutList, Columns3, Pencil, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogBody, DialogFooter, DialogClose, DialogDescription } from '@/components/ui/dialog';

const STATUS_FILTERS = [
  { value: '', label: 'All statuses' },
  { value: 'todo', label: 'To Do' }, { value: 'in_progress', label: 'In Progress' }, { value: 'completed', label: 'Completed' },
];
const PRIORITY_FILTERS = [
  { value: '', label: 'All priorities' },
  { value: 'low', label: 'Low' }, { value: 'medium', label: 'Medium' }, { value: 'high', label: 'High' }, { value: 'urgent', label: 'Urgent' },
];
const SORT_OPTIONS = [
  { value: 'createdAt:desc', label: 'Newest first' },
  { value: 'dueDate:asc', label: 'Due date ↑' },
  { value: 'priority:desc', label: 'Priority ↓' },
  { value: 'title:asc', label: 'Title A–Z' },
];
const KANBAN_COLS: { status: TaskStatus; label: string; color: string }[] = [
  { status: 'todo', label: 'To Do', color: 'bg-slate-400' },
  { status: 'in_progress', label: 'In Progress', color: 'bg-primary' },
  { status: 'completed', label: 'Completed', color: 'bg-emerald-500' },
];

function priorityBadge(p: string) {
  return p === 'urgent' ? 'destructive' : p === 'high' ? 'warning' : p === 'medium' ? 'info' : 'muted';
}

export default function TasksPage() {
  const qc = useQueryClient();
  const [search, setSearch] = React.useState('');
  const debounced = useDebounce(search);
  const [status, setStatus] = React.useState('');
  const [priority, setPriority] = React.useState('');
  const [projectId, setProjectId] = React.useState('');
  const [sort, setSort] = React.useState('createdAt:desc');
  const [view, setView] = React.useState<'list' | 'kanban'>('list');
  const [page, setPage] = React.useState(1);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Task | null>(null);
  const [deleting, setDeleting] = React.useState<Task | null>(null);
  const limit = 20;
  const [sortBy, sortOrder] = sort.split(':');

  const projects = useQuery({
    queryKey: ['projects', 'select-all'],
    queryFn: () => projectsApi.list({ limit: 100, sortBy: 'name', sortOrder: 'asc' }),
  });
  const projectNames = React.useMemo(() => {
    const map = new Map<string, string>();
    (projects.data?.items ?? []).forEach((p: Project) => map.set(p.id, p.name));
    return map;
  }, [projects.data]);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['tasks', { search: debounced, status, priority, projectId, sortBy, sortOrder, page }],
    queryFn: () => tasksApi.list({
      search: debounced || undefined, status: status || undefined, priority: priority || undefined,
      projectId: projectId || undefined, sortBy, sortOrder: sortOrder as 'asc' | 'desc', page, limit,
    }),
  });

  const createMut = useMutation({
    mutationFn: (body: Parameters<typeof tasksApi.create>[0]) => tasksApi.create(body),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['tasks'] }); qc.invalidateQueries({ queryKey: ['analytics'] }); toast('success', 'Task created'); setDialogOpen(false); },
    onError: (e) => toast('error', e instanceof ApiError ? e.message : 'Failed to create task'),
  });
  const updateMut = useMutation({
    mutationFn: ({ id, body }: { id: string; body: Parameters<typeof tasksApi.update>[1] }) => tasksApi.update(id, body),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['tasks'] }); qc.invalidateQueries({ queryKey: ['analytics'] }); },
    onError: (e) => toast('error', e instanceof ApiError ? e.message : 'Failed to update task'),
  });
  const deleteMut = useMutation({
    mutationFn: (id: string) => tasksApi.remove(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['tasks'] }); qc.invalidateQueries({ queryKey: ['analytics'] }); toast('success', 'Task deleted'); setDeleting(null); },
    onError: (e) => toast('error', e instanceof ApiError ? e.message : 'Failed to delete task'),
  });

  const moveTask = (task: Task, newStatus: TaskStatus) => {
    if (task.status !== newStatus) updateMut.mutate({ id: task.id, body: { status: newStatus } });
  };

  const allTasks = data?.items ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tasks"
        description="Manage and prioritize your work"
        actions={<Button onClick={() => { setEditing(null); setDialogOpen(true); }}><Plus className="mr-1 h-4 w-4" />New task</Button>}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search tasks…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="pl-9" aria-label="Search tasks" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={projectId} onChange={(e) => { setProjectId(e.target.value); setPage(1); }} className="w-44"
            options={[{ value: '', label: 'All projects' }, ...(projects.data?.items ?? []).map((p) => ({ value: p.id, label: p.name }))]}
            aria-label="Filter by project" />
          <Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} options={STATUS_FILTERS} className="w-36" aria-label="Filter by status" />
          <Select value={priority} onChange={(e) => { setPriority(e.target.value); setPage(1); }} options={PRIORITY_FILTERS} className="w-36" aria-label="Filter by priority" />
          <SortSelect value={sort} onChange={setSort} options={SORT_OPTIONS} />
          <div className="flex rounded-md border">
            <button onClick={() => setView('list')} className={`p-2 ${view === 'list' ? 'bg-muted' : 'text-muted-foreground'}`} aria-label="List view" aria-pressed={view === 'list'}><LayoutList className="h-4 w-4" /></button>
            <button onClick={() => setView('kanban')} className={`p-2 ${view === 'kanban' ? 'bg-muted' : 'text-muted-foreground'}`} aria-label="Kanban view" aria-pressed={view === 'kanban'}><Columns3 className="h-4 w-4" /></button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <TableSkeleton rows={6} />
      ) : isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : allTasks.length === 0 ? (
        <EmptyState
          title={search || status || priority || projectId ? 'No tasks match your filters' : 'No tasks yet'}
          description={search || status || priority || projectId ? 'Try adjusting your filters.' : 'Create your first task to start tracking work.'}
          action={!search && !status && !priority && !projectId ? <Button size="sm" onClick={() => setDialogOpen(true)}><Plus className="mr-1 h-4 w-4" />New task</Button> : undefined}
        />
      ) : view === 'list' ? (
        <>
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
                      <th className="px-4 py-3 font-medium">Title</th>
                      <th className="px-4 py-3 font-medium">Project</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">Priority</th>
                      <th className="px-4 py-3 font-medium">Due date</th>
                      <th className="px-4 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {allTasks.map((t) => (
                      <tr key={t.id} className="hover:bg-muted/40">
                        <td className="max-w-[240px] px-4 py-3">
                          <p className="truncate font-medium">{t.title}</p>
                          {t.description && <p className="truncate text-xs text-muted-foreground">{t.description}</p>}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">{projectNames.get(t.projectId) ?? '—'}</td>
                        <td className="px-4 py-3">
                          <Select value={t.status} onChange={(e) => moveTask(t, e.target.value as TaskStatus)}
                            options={KANBAN_COLS.map((c) => ({ value: c.status, label: c.label }))}
                            className="h-8 w-32 text-xs" aria-label={`Status for ${t.title}`} />
                        </td>
                        <td className="px-4 py-3"><Badge variant={priorityBadge(t.priority)}>{statusLabel(t.priority)}</Badge></td>
                        <td className="px-4 py-3 text-muted-foreground">{formatDate(t.dueDate)}</td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setEditing(t); setDialogOpen(true); }} aria-label={`Edit ${t.title}`}><Pencil className="h-3.5 w-3.5" /></Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setDeleting(t)} aria-label={`Delete ${t.title}`}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
          {data?.pagination && data.pagination.totalPages > 1 && (
            <div className="flex items-center justify-between text-sm">
              <p className="text-muted-foreground">Page {data.pagination.page} of {data.pagination.totalPages}</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
                <Button variant="outline" size="sm" disabled={page >= data.pagination!.totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
              </div>
            </div>
          )}
        </>
      ) : (
        <KanbanBoard tasks={allTasks} projectNames={projectNames} onMove={moveTask} onEdit={(t) => { setEditing(t); setDialogOpen(true); }} onDelete={setDeleting} />
      )}

      <TaskFormDialog
        open={dialogOpen} onOpenChange={setDialogOpen} task={editing}
        onSubmit={(values) => {
          if (editing) updateMut.mutate({ id: editing.id, body: values });
          else createMut.mutate(values);
        }}
        submitting={createMut.isPending || updateMut.isPending}
      />

      <Dialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Delete task?</DialogTitle><DialogClose onClick={() => setDeleting(null)} /></DialogHeader>
          <DialogBody><DialogDescription>Delete <strong>{deleting?.title}</strong>? This cannot be undone.</DialogDescription></DialogBody>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)}>Cancel</Button>
            <Button variant="destructive" disabled={deleteMut.isPending} onClick={() => deleting && deleteMut.mutate(deleting.id)}>
              {deleteMut.isPending ? 'Deleting…' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function KanbanBoard({ tasks, projectNames, onMove, onEdit, onDelete }: {
  tasks: Task[];
  projectNames: Map<string, string>;
  onMove: (t: Task, s: TaskStatus) => void;
  onEdit: (t: Task) => void;
  onDelete: (t: Task) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {KANBAN_COLS.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.status);
        return (
          <div key={col.status} className="rounded-xl border bg-muted/30 p-3">
            <div className="mb-3 flex items-center gap-2 px-1">
              <span className={`h-2.5 w-2.5 rounded-full ${col.color}`} />
              <h3 className="text-sm font-semibold">{col.label}</h3>
              <span className="ml-auto rounded-full bg-background px-2 py-0.5 text-xs text-muted-foreground">{colTasks.length}</span>
            </div>
            <div className="space-y-2">
              {colTasks.length === 0 && (
                <p className="rounded-lg border border-dashed px-3 py-6 text-center text-xs text-muted-foreground">No tasks</p>
              )}
              {colTasks.map((t) => (
                <Card key={t.id} className="p-3">
                  <p className="text-sm font-medium leading-snug">{t.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{projectNames.get(t.projectId) ?? '—'} · Due {formatDate(t.dueDate)}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <Badge variant={priorityBadge(t.priority)} className="text-[10px]">{statusLabel(t.priority)}</Badge>
                    <div className="flex gap-1">
                      {col.status !== 'completed' && (
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onMove(t, 'completed')} aria-label={`Complete ${t.title}`} title="Mark complete">
                          <span className="text-xs">✓</span>
                        </Button>
                      )}
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onEdit(t)} aria-label={`Edit ${t.title}`}><Pencil className="h-3 w-3" /></Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onDelete(t)} aria-label={`Delete ${t.title}`}><Trash2 className="h-3 w-3 text-destructive" /></Button>
                    </div>
                  </div>
                  {/* accessible status control */}
                  <label className="sr-only" htmlFor={`move-${t.id}`}>Move task status</label>
                  <select
                    id={`move-${t.id}`}
                    value={t.status}
                    onChange={(e) => onMove(t, e.target.value as TaskStatus)}
                    className="mt-2 w-full rounded border bg-background px-2 py-1 text-xs"
                  >
                    {KANBAN_COLS.map((c) => <option key={c.status} value={c.status}>{c.label}</option>)}
                  </select>
                </Card>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
