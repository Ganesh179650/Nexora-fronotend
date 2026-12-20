import { describe, it, expect } from 'vitest';
import { loginSchema, registerSchema, projectSchema, taskSchema } from '@/schemas';

describe('login schema', () => {
  it('accepts valid credentials', () => {
    expect(loginSchema.safeParse({ email: 'a@b.com', password: 'x' }).success).toBe(true);
  });
  it('rejects invalid email', () => {
    expect(loginSchema.safeParse({ email: 'nope', password: 'x' }).success).toBe(false);
  });
  it('rejects empty password', () => {
    expect(loginSchema.safeParse({ email: 'a@b.com', password: '' }).success).toBe(false);
  });
});

describe('register schema', () => {
  it('accepts valid registration', () => {
    const r = registerSchema.safeParse({ name: 'Jane Doe', email: 'j@x.com', password: 'password123', confirmPassword: 'password123' });
    expect(r.success).toBe(true);
  });
  it('rejects mismatched passwords', () => {
    const r = registerSchema.safeParse({ name: 'Jane Doe', email: 'j@x.com', password: 'password123', confirmPassword: 'different1' });
    expect(r.success).toBe(false);
  });
  it('rejects short password', () => {
    const r = registerSchema.safeParse({ name: 'Jane Doe', email: 'j@x.com', password: 'short', confirmPassword: 'short' });
    expect(r.success).toBe(false);
  });
});

describe('project schema', () => {
  const valid = { name: 'My Project', description: '', status: 'active', priority: 'high', startDate: '2026-01-01', dueDate: '2026-12-31', progress: 50, owner: 'Me' };
  it('accepts valid project', () => {
    expect(projectSchema.safeParse(valid).success).toBe(true);
  });
  it('rejects missing name', () => {
    expect(projectSchema.safeParse({ ...valid, name: '' }).success).toBe(false);
  });
  it('rejects progress > 100', () => {
    expect(projectSchema.safeParse({ ...valid, progress: 101 }).success).toBe(false);
  });
  it('rejects invalid status', () => {
    expect(projectSchema.safeParse({ ...valid, status: 'bogus' }).success).toBe(false);
  });
});

describe('task schema', () => {
  const valid = { projectId: 'p1', title: 'Do thing', description: '', status: 'todo', priority: 'medium', dueDate: '2026-06-01', assignee: '' };
  it('accepts valid task', () => {
    expect(taskSchema.safeParse(valid).success).toBe(true);
  });
  it('requires project', () => {
    expect(taskSchema.safeParse({ ...valid, projectId: '' }).success).toBe(false);
  });
});
