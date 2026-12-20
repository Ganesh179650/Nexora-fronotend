import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from '@/lib/api';

describe('API client', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('sends API requests through the same-origin proxy', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      status: 200,
      json: async () => ({ success: true, data: {} }),
    });
    vi.stubGlobal('fetch', fetchMock);

    await api.get('/auth/me');

    expect(fetchMock).toHaveBeenCalledWith(
      `${window.location.origin}/api/v1/auth/me`,
      expect.objectContaining({ credentials: 'include' }),
    );
  });
});
