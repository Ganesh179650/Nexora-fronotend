export type ProjectStatus = 'planned' | 'active' | 'on_hold' | 'completed';
export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'todo' | 'in_progress' | 'completed';

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  userId: string;
  name: string;
  description: string;
  status: ProjectStatus;
  priority: Priority;
  startDate: string;
  dueDate: string;
  progress: number;
  owner: string;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  userId: string;
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  dueDate: string;
  assignee: string;
  createdAt: string;
  updatedAt: string;
  projectName?: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  pagination?: Pagination;
  error?: { code: string; message: string };
}

export interface Activity {
  id: string;
  userId: string;
  type: string;
  message: string;
  entityId?: string;
  entityType?: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'deadline' | 'task' | 'project' | 'system';
  read: boolean;
  createdAt: string;
}

export interface OverviewMetrics {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  plannedProjects: number;
  onHoldProjects: number;
  totalTasks: number;
  pendingTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  taskCompletionRate: number;
  averageProjectProgress: number;
  overdueTasks: number;
  upcomingDeadlines: number;
}

export interface ProjectPerformance {
  id: string;
  name: string;
  status: ProjectStatus;
  priority: Priority;
  progress: number;
  totalTasks: number;
  completedTasks: number;
  taskCompletionRate: number;
  dueDate: string;
}

export interface DistributionItem {
  status?: string;
  priority?: string;
  count: number;
}

export interface TrendPoint {
  weekStart?: string;
  month?: string;
  completed?: number;
  created?: number;
}

export interface UserPreferences {
  id?: string;
  userId: string;
  theme: 'light' | 'dark' | 'system';
  notifications: {
    email: boolean;
    deadlines: boolean;
    taskUpdates: boolean;
    projectUpdates: boolean;
  };
  updatedAt?: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatResponse {
  message: string;
  mode: 'demo';
  timestamp: string;
  references: { type: 'project' | 'task'; id: string; label: string }[];
}
