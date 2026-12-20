import { describe, it, expect } from 'vitest';
import { formatDate, statusLabel, timeAgo, cn } from '@/lib/utils';

describe('formatDate', () => {
  it('formats ISO date', () => {
    expect(formatDate('2026-01-15')).toMatch(/Jan|2026/);
  });
  it('returns dash for invalid', () => {
    expect(formatDate('not-a-date')).toBe('—');
    expect(formatDate(null)).toBe('—');
    expect(formatDate(undefined)).toBe('—');
  });
});

describe('statusLabel', () => {
  it('humanizes status', () => {
    expect(statusLabel('in_progress')).toBe('In Progress');
    expect(statusLabel('on_hold')).toBe('On Hold');
    expect(statusLabel('completed')).toBe('Completed');
  });
});

describe('timeAgo', () => {
  it('handles recent', () => {
    expect(timeAgo(new Date().toISOString())).toBe('just now');
  });
  it('handles hours', () => {
    const d = new Date(Date.now() - 3 * 3600 * 1000).toISOString();
    expect(timeAgo(d)).toBe('3h ago');
  });
});

describe('cn', () => {
  it('merges classes', () => {
    expect(cn('a', 'b')).toBe('a b');
    expect(cn('px-2', 'px-4')).toBe('px-4');
  });
});
