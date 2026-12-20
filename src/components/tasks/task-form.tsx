'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { taskSchema, type TaskFormValues } from '@/schemas';
import type { Task, Project } from '@/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogBody, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { useQuery } from '@tanstack/react-query';
import { projectsApi } from '@/services/api';

const STATUS_OPTIONS = [
  { value: 'todo', label: 'To Do' }, { value: 'in_progress', label: 'In Progress' }, { value: 'completed', label: 'Completed' },
];
const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' }, { value: 'medium', label: 'Medium' }, { value: 'high', label: 'High' }, { value: 'urgent', label: 'Urgent' },
];

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  task?: Task | null;
  fixedProjectId?: string;
  onSubmit: (values: TaskFormValues & { projectId: string }) => void | Promise<void>;
  submitting?: boolean;
}

export function TaskFormDialog({ open, onOpenChange, task, fixedProjectId, onSubmit, submitting }: Props) {
  const { data: projectsData } = useQuery({
    queryKey: ['projects', 'all-for-select'],
    queryFn: () => projectsApi.list({ limit: 100, sortBy: 'name', sortOrder: 'asc' }),
    enabled: open && !fixedProjectId,
  });
  const projects: Project[] = projectsData?.items ?? [];

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      projectId: '', title: '', description: '', status: 'todo', priority: 'medium',
      dueDate: '', assignee: '',
    },
  });

  React.useEffect(() => {
    if (open) {
      reset(task ? {
        projectId: task.projectId, title: task.title, description: task.description,
        status: task.status, priority: task.priority,
        dueDate: task.dueDate?.slice(0, 10) ?? '', assignee: task.assignee,
      } : {
        projectId: fixedProjectId ?? '', title: '', description: '', status: 'todo',
        priority: 'medium', dueDate: '', assignee: '',
      });
    }
  }, [open, task, fixedProjectId, reset]);

  const projectId = watch('projectId');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{task ? 'Edit task' : 'New task'}</DialogTitle>
          <DialogClose onClick={() => onOpenChange(false)} />
        </DialogHeader>
        <form onSubmit={handleSubmit((v) => onSubmit({ ...v, projectId: v.projectId || fixedProjectId || '' }))}>
          <DialogBody className="space-y-4">
            {!fixedProjectId && (
              <div className="space-y-2">
                <Label htmlFor="t-project">Project</Label>
                <Select
                  id="t-project" {...register('projectId')}
                  placeholder={projects.length === 0 ? 'No projects — create one first' : 'Select a project'}
                  options={projects.map((p) => ({ value: p.id, label: p.name }))}
                />
                {errors.projectId && <p className="text-xs text-destructive">{errors.projectId.message}</p>}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="t-title">Title</Label>
              <Input id="t-title" {...register('title')} placeholder="What needs to be done?" />
              {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="t-desc">Description</Label>
              <Textarea id="t-desc" {...register('description')} placeholder="Optional details" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="t-status">Status</Label>
                <Select id="t-status" {...register('status')} options={STATUS_OPTIONS} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="t-priority">Priority</Label>
                <Select id="t-priority" {...register('priority')} options={PRIORITY_OPTIONS} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="t-due">Due date</Label>
                <Input id="t-due" type="date" {...register('dueDate')} />
                {errors.dueDate && <p className="text-xs text-destructive">{errors.dueDate.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="t-assignee">Assignee</Label>
                <Input id="t-assignee" {...register('assignee')} placeholder="Name" />
              </div>
            </div>
            {projectId === '' && !fixedProjectId && (
              <p className="text-xs text-amber-600">Select a project to enable saving.</p>
            )}
          </DialogBody>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={submitting || (!fixedProjectId && !projectId)}>
              {submitting ? 'Saving…' : task ? 'Save changes' : 'Create task'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
