import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});
export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});
export type RegisterFormValues = z.infer<typeof registerSchema>;

export const projectSchema = z.object({
  name: z.string().trim().min(2, 'Project name is required').max(200),
  description: z.string().max(2000),
  status: z.enum(['planned', 'active', 'on_hold', 'completed']),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  startDate: z.string().min(1, 'Start date is required'),
  dueDate: z.string().min(1, 'Due date is required'),
  progress: z.number().min(0).max(100),
  owner: z.string().max(100),
});
export type ProjectFormValues = z.infer<typeof projectSchema>;

export const taskSchema = z.object({
  projectId: z.string().min(1, 'Select a project'),
  title: z.string().trim().min(2, 'Title is required').max(300),
  description: z.string().max(2000),
  status: z.enum(['todo', 'in_progress', 'completed']),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  dueDate: z.string().min(1, 'Due date is required'),
  assignee: z.string().max(100),
});
export type TaskFormValues = z.infer<typeof taskSchema>;

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  currentPassword: z.string().optional(),
  newPassword: z.string().optional(),
});
export type ProfileFormValues = z.infer<typeof profileSchema>;
