'use client';

import * as React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { projectsApi } from '@/services/api';
import { projectSchema, type ProjectFormValues } from '@/schemas';
import type { Project, ProjectStatus, Priority } from '@/types';
import { PageHeader, EmptyState, ErrorState } from '@/components/shared/states';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogBody, DialogFooter, DialogClose, DialogDescription } from '@/components/ui/dialog';
import { SortSelect } from '@/components/ui/dropdown-menu';
import { TableSkeleton } from '@/components/ui/skeleton';
import { toast } from '@/components/shared/toast';
import { formatDate, statusLabel } from '@/lib/utils';
import { useDebounce } from '@/hooks/use-debounce';
import { Plus, Search, LayoutGrid, List, Pencil, Trash2, ArrowUpDown } from 'lucide-react';
import { ApiError } from '@/lib/api';

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'planned', label: 'Planned' },
  { value: 'active', label: 'Active' },
  { value: 'on_hold', label: 'On Hold' },
  { value: 'completed', label: 'Completed' },
];
const PRIORITY_OPTIONS = [
  { value: '', label: 'All priorities' },
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];
const SORT_OPTIONS = [
  { value: 'createdAt:desc', label: 'Newest first' },
  { value: 'createdAt:asc', label: 'Oldest first' },
  { value: 'name:asc', label: 'Name A–Z' },
  { value: 'name:desc', label: 'Name Z–A' },
  { value: 'dueDate:asc', label: 'Due date ↑' },
  { value: 'progress:desc', label: 'Progress ↓' },
];

function statusVariant(s: string) {
  return s === 'completed' ? 'success' : s === 'active' ? 'default' : s === 'on_hold' ? 'warning' : 'muted';
}
function priorityVariant(p: string) {
  return p === 'urgent' ? 'destructive' : p === 'high' ? 'warning' : p === 'medium' ? 'info' : 'muted';
}

export default function ProjectsPage() {
  const qc = useQueryClient();
  const searchParams = useSearchParams();
  const [search, setSearch] = React.useState('');
  const debouncedSearch = useDebounce(search);
  const [status, setStatus] = React.useState('');
  const [priority, setPriority] = React.useState('');
  const [sort, setSort] = React.useState('createdAt:desc');
  const [view, setView] = React.useState<'grid' | 'list'>('grid');
  const [page, setPage] = React.useState(1);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Project | null>(null);
  const [deleting, setDeleting] = React.useState<Project | null>(null);
  const limit = 9;

  const [sortBy, sortOrder] = sort.split(':');

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['projects', { search: debouncedSearch, status, priority, sortBy, sortOrder, page }],
    queryFn: () => projectsApi.list({
      search: debouncedSearch || undefined, status: status || undefined,
      priority: priority || undefined, sortBy, sortOrder: sortOrder as 'asc' | 'desc',
      page, limit,
    }),
  });

  // Auto-open create dialog via ?new=1
  React.useEffect(() => {
    if (searchParams.get('new') === '1') { setEditing(null); setDialogOpen(true); }
  }, [searchParams]);

  const createMut = useMutation({
    mutationFn: (body: ProjectFormValues) => projectsApi.create(body as Partial<Project>),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['projects'] }); qc.invalidateQueries({ queryKey: ['analytics'] }); toast('success', 'Project created'); setDialogOpen(false); },
    onError: (e) => toast('error', e instanceof ApiError ? e.message : 'Failed to create project'),
  });
  const updateMut = useMutation({
    mutationFn: ({ id, body }: { id: string; body: Partial<Project> }) => projectsApi.update(id, body),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['projects'] }); qc.invalidateQueries({ queryKey: ['analytics'] }); toast('success', 'Project updated'); setDialogOpen(false); setEditing(null); },
    onError: (e) => toast('error', e instanceof ApiError ? e.message : 'Failed to update project'),
  });
  const deleteMut = useMutation({
    mutationFn: (id: string) => projectsApi.remove(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['projects'] }); qc.invalidateQueries({ queryKey: ['analytics'] }); toast('success', 'Project deleted'); setDeleting(null); },
    onError: (e) => toast('error', e instanceof ApiError ? e.message : 'Failed to delete project'),
  });

  const openCreate = () => { setEditing(null); setDialogOpen(true); };
  const openEdit = (p: Project) => { setEditing(p); setDialogOpen(true); };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projects"
        description="Create, track and manage your projects"
        actions={<Button onClick={openCreate}><Plus className="mr-1 h-4 w-4" />New project</Button>}
      />

      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search projects…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="pl-9" aria-label="Search projects"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} options={STATUS_OPTIONS} className="w-36" aria-label="Filter by status" />
          <Select value={priority} onChange={(e) => { setPriority(e.target.value); setPage(1); }} options={PRIORITY_OPTIONS} className="w-36" aria-label="Filter by priority" />
          <SortSelect value={sort} onChange={setSort} options={SORT_OPTIONS} />
          <div className="flex rounded-md border">
            <button onClick={() => setView('grid')} className={`p-2 ${view === 'grid' ? 'bg-muted text-foreground' : 'text-muted-foreground'}`} aria-label="Grid view" aria-pressed={view === 'grid'}>
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button onClick={() => setView('list')} className={`p-2 ${view === 'list' ? 'bg-muted text-foreground' : 'text-muted-foreground'}`} aria-label="List view" aria-pressed={view === 'list'}>
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <TableSkeleton rows={4} />
      ) : isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (data?.items ?? []).length === 0 ? (
        <EmptyState
          title={search || status || priority ? 'No projects match your filters' : 'No projects yet'}
          description={search || status || priority ? 'Try adjusting your search or filters.' : 'Create your first project to start tracking work.'}
          action={!search && !status && !priority ? <Button size="sm" onClick={openCreate}><Plus className="mr-1 h-4 w-4" />New project</Button> : undefined}
        />
      ) : view === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data!.items.map((p) => (
            <ProjectCard key={p.id} project={p} onEdit={() => openEdit(p)} onDelete={() => setDeleting(p)} />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <th className="px-4 py-3 font-medium">Name</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Priority</th>
                    <th className="px-4 py-3 font-medium">Progress</th>
                    <th className="px-4 py-3 font-medium">Due date</th>
                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {data!.items.map((p) => (
                    <tr key={p.id} className="hover:bg-muted/40">
                      <td className="px-4 py-3">
                        <Link href={`/dashboard/projects/${p.id}`} className="font-medium text-primary hover:underline">{p.name}</Link>
                        <p className="text-xs text-muted-foreground line-clamp-1">{p.description || '—'}</p>
                      </td>
                      <td className="px-4 py-3"><Badge variant={statusVariant(p.status)}>{statusLabel(p.status)}</Badge></td>
                      <td className="px-4 py-3"><Badge variant={priorityVariant(p.priority)}>{statusLabel(p.priority)}</Badge></td>
                      <td className="px-4 py-3"><div className="flex items-center gap-2"><Progress value={p.progress} className="h-1.5 w-20" /><span className="text-xs text-muted-foreground">{p.progress}%</span></div></td>
                      <td className="px-4 py-3 text-muted-foreground">{formatDate(p.dueDate)}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openEdit(p)} aria-label={`Edit ${p.name}`}><Pencil className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" onClick={() => setDeleting(p)} aria-label={`Delete ${p.name}`}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Pagination */}
      {data?.pagination && data.pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <p className="text-muted-foreground">Page {data.pagination.page} of {data.pagination.totalPages} · {data.pagination.total} projects</p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
            <Button variant="outline" size="sm" disabled={page >= data.pagination!.totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
          </div>
        </div>
      )}

      <ProjectFormDialog
        open={dialogOpen}
        onOpenChange={(o) => { setDialogOpen(o); if (!o) setEditing(null); }}
        project={editing}
        onSubmit={(values) => {
          if (editing) updateMut.mutate({ id: editing.id, body: values });
          else createMut.mutate(values);
        }}
        submitting={createMut.isPending || updateMut.isPending}
      />

      {/* Delete confirmation */}
      <Dialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete project?</DialogTitle>
            <DialogClose onClick={() => setDeleting(null)} />
          </DialogHeader>
          <DialogBody>
            <DialogDescription>
              This will permanently delete <strong>{deleting?.name}</strong> and all of its tasks. This action cannot be undone.
            </DialogDescription>
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)}>Cancel</Button>
            <Button variant="destructive" disabled={deleteMut.isPending} onClick={() => deleting && deleteMut.mutate(deleting.id)}>
              {deleteMut.isPending ? 'Deleting…' : 'Delete project'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ProjectCard({ project: p, onEdit, onDelete }: { project: Project; onEdit: () => void; onDelete: () => void }) {
  return (
    <Card className="group flex flex-col transition-shadow hover:shadow-popover">
      <CardContent className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex items-start justify-between gap-2">
          <Link href={`/dashboard/projects/${p.id}`} className="font-heading font-semibold leading-snug hover:text-primary">
            {p.name}
          </Link>
          <div className="flex shrink-0 gap-1 opacity-0 transition-opacity group-hover:opacity-100">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onEdit} aria-label={`Edit ${p.name}`}><Pencil className="h-3.5 w-3.5" /></Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onDelete} aria-label={`Delete ${p.name}`}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
          </div>
        </div>
        <p className="mb-4 line-clamp-2 flex-1 text-sm text-muted-foreground">{p.description || 'No description'}</p>
        <div className="mb-3">
          <div className="mb-1 flex justify-between text-xs text-muted-foreground"><span>Progress</span><span>{p.progress}%</span></div>
          <Progress value={p.progress} className="h-1.5" />
        </div>
        <div className="flex items-center justify-between">
          <div className="flex gap-1.5">
            <Badge variant={statusVariant(p.status)}>{statusLabel(p.status)}</Badge>
            <Badge variant={priorityVariant(p.priority)}>{statusLabel(p.priority)}</Badge>
          </div>
          <span className="text-xs text-muted-foreground">Due {formatDate(p.dueDate)}</span>
        </div>
      </CardContent>
    </Card>
  );
}

function ProjectFormDialog({ open, onOpenChange, project, onSubmit, submitting }: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  project: Project | null;
  onSubmit: (values: ProjectFormValues) => void;
  submitting: boolean;
}) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: '', description: '', status: 'planned', priority: 'medium',
      startDate: new Date().toISOString().slice(0, 10), dueDate: '', progress: 0, owner: '',
    },
  });

  React.useEffect(() => {
    if (open) {
      reset(project ? {
        name: project.name, description: project.description, status: project.status,
        priority: project.priority, startDate: project.startDate?.slice(0, 10) ?? '',
        dueDate: project.dueDate?.slice(0, 10) ?? '', progress: project.progress, owner: project.owner,
      } : {
        name: '', description: '', status: 'planned', priority: 'medium',
        startDate: new Date().toISOString().slice(0, 10), dueDate: '', progress: 0, owner: '',
      });
    }
  }, [open, project, reset]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{project ? 'Edit project' : 'New project'}</DialogTitle>
          <DialogClose onClick={() => onOpenChange(false)} />
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogBody className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="p-name">Project name</Label>
              <Input id="p-name" {...register('name')} placeholder="e.g. Customer Portal" />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="p-desc">Description</Label>
              <Textarea id="p-desc" {...register('description')} placeholder="What is this project about?" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="p-status">Status</Label>
                <Select id="p-status" {...register('status')} options={[
                  { value: 'planned', label: 'Planned' }, { value: 'active', label: 'Active' },
                  { value: 'on_hold', label: 'On Hold' }, { value: 'completed', label: 'Completed' },
                ]} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="p-priority">Priority</Label>
                <Select id="p-priority" {...register('priority')} options={[
                  { value: 'low', label: 'Low' }, { value: 'medium', label: 'Medium' },
                  { value: 'high', label: 'High' }, { value: 'urgent', label: 'Urgent' },
                ]} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="p-start">Start date</Label>
                <Input id="p-start" type="date" {...register('startDate')} />
                {errors.startDate && <p className="text-xs text-destructive">{errors.startDate.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="p-due">Due date</Label>
                <Input id="p-due" type="date" {...register('dueDate')} />
                {errors.dueDate && <p className="text-xs text-destructive">{errors.dueDate.message}</p>}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="p-progress">Progress (%)</Label>
                <Input id="p-progress" type="number" min={0} max={100} {...register('progress', { valueAsNumber: true })} />
                {errors.progress && <p className="text-xs text-destructive">{errors.progress.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="p-owner">Owner</Label>
                <Input id="p-owner" {...register('owner')} placeholder="Team or person" />
              </div>
            </div>
          </DialogBody>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Saving…' : project ? 'Save changes' : 'Create project'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
