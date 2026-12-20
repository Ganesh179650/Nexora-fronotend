import { api } from '@/lib/api';
import type {
  Project, Task, OverviewMetrics, ProjectPerformance, DistributionItem,
  TrendPoint, Activity, AppNotification, UserPreferences, ChatResponse, Pagination,
} from '@/types';

export interface ListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  priority?: string;
  projectId?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface ListResult<T> {
  items: T[];
  pagination?: Pagination;
}

function toList<T>(res: { data: T[]; pagination?: Pagination }): ListResult<T> {
  return { items: res.data ?? [], pagination: res.pagination };
}

// ---- Projects ----
export const projectsApi = {
  list: (params: ListParams = {}) => api.get<Project[]>('/projects', params as Record<string, string | number | undefined>).then(toList),
  get: (id: string) => api.get<Project & { tasks?: Task[] }>(`/projects/${id}`).then((r) => r.data),
  create: (body: Partial<Project>) => api.post<Project>('/projects', body).then((r) => r.data),
  update: (id: string, body: Partial<Project>) => api.patch<Project>(`/projects/${id}`, body).then((r) => r.data),
  remove: (id: string) => api.delete(`/projects/${id}`),
};

// ---- Tasks ----
export const tasksApi = {
  list: (params: ListParams = {}) => api.get<Task[]>('/tasks', params as Record<string, string | number | undefined>).then(toList),
  get: (id: string) => api.get<Task>(`/tasks/${id}`).then((r) => r.data),
  create: (body: Partial<Task>) => api.post<Task>('/tasks', body).then((r) => r.data),
  update: (id: string, body: Partial<Task>) => api.patch<Task>(`/tasks/${id}`, body).then((r) => r.data),
  remove: (id: string) => api.delete(`/tasks/${id}`),
};

// ---- Analytics ----
export const analyticsApi = {
  overview: () => api.get<OverviewMetrics>('/analytics/overview').then((r) => r.data),
  projects: () => api.get<ProjectPerformance[]>('/analytics/projects').then((r) => r.data),
  tasks: () =>
    api.get<{
      statusDistribution: DistributionItem[];
      priorityDistribution: DistributionItem[];
      completionTrends: TrendPoint[];
      activityTrends: TrendPoint[];
    }>('/analytics/tasks').then((r) => r.data),
  trends: () =>
    api.get<{
      completionTrends: TrendPoint[];
      activityTrends: TrendPoint[];
      projectStatus: DistributionItem[];
      priority: DistributionItem[];
    }>('/analytics/trends').then((r) => r.data),
  recentProjects: () => api.get<Project[]>('/analytics/recent-projects').then((r) => r.data),
  upcomingDeadlines: () => api.get<(Task & { projectName: string })[]>('/analytics/upcoming-deadlines').then((r) => r.data),
};

// ---- Reports ----
export const reportsApi = {
  summary: (params: { from?: string; to?: string } = {}) =>
    api.get<Record<string, unknown>>('/reports/summary', params as Record<string, string>).then((r) => r.data),
  projects: (params: { from?: string; to?: string } = {}) =>
    api.get<(Project & { totalTasks: number; completedTasks: number })[]>('/reports/projects', params as Record<string, string>).then((r) => r.data),
  tasks: (params: { from?: string; to?: string; projectId?: string } = {}) =>
    api.get<(Task & { projectName: string })[]>('/reports/tasks', params as Record<string, string>).then((r) => r.data),
};

// ---- Activities & Notifications ----
export const activityApi = {
  list: (params: ListParams = {}) => api.get<Activity[]>('/activities', params as Record<string, string | number | undefined>).then(toList),
};

export const notificationsApi = {
  list: (params: ListParams & { unread?: boolean } = {}) =>
    api.get<{ notifications: AppNotification[]; unreadCount: number }>('/notifications', {
      ...params, unread: params.unread ? 'true' : undefined,
    } as Record<string, string | number | undefined>).then((r) => r.data),
  markRead: (id: string) => api.patch<AppNotification>(`/notifications/${id}/read`),
  markAllRead: () => api.patch<{ count: number }>('/notifications/read-all'),
};

// ---- Assistant ----
export const assistantApi = {
  chat: (message: string, history: { role: 'user' | 'assistant'; content: string }[] = []) =>
    api.post<ChatResponse>('/assistant/chat', { message, history }).then((r) => r.data),
  capabilities: () => api.get<{ mode: 'demo'; provider: string; intents: string[]; note: string }>('/assistant/capabilities').then((r) => r.data),
};

// ---- User ----
export const userApi = {
  update: (body: { name?: string; email?: string; currentPassword?: string; newPassword?: string }) =>
    api.patch<{ user: import('@/types').User }>('/users/me', body).then((r) => r.data),
  getPreferences: () => api.get<UserPreferences>('/users/me/preferences').then((r) => r.data),
  updatePreferences: (body: Partial<UserPreferences>) =>
    api.put<UserPreferences>('/users/me/preferences', body).then((r) => r.data),
};
