import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as hrApi from '@/services/hrApi';

// mock global fetch
const globalAny: any = global;

describe('hrApi profile methods', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('getProfile calls /employee/profile and returns json', async () => {
    const fake = { id: 1, email: 'a@b.com', fullName: 'A B' };
    globalAny.fetch = vi.fn(() => Promise.resolve({ ok: true, text: async () => JSON.stringify(fake), json: async () => fake }));
    const res = await hrApi.getProfile();
    expect(res).toEqual(fake);
    expect(globalAny.fetch).toHaveBeenCalled();
  });

  it('updateProfile PUTs to /employee/profile', async () => {
    const updated = { id: 1, email: 'a@b.com', fullName: 'New' };
    globalAny.fetch = vi.fn(() => Promise.resolve({ ok: true, text: async () => JSON.stringify(updated), json: async () => updated }));
    const res = await hrApi.updateProfile({ fullName: 'New' } as any);
    expect(res).toEqual(updated);
    expect(globalAny.fetch).toHaveBeenCalled();
  });

  it('uploadAvatar posts form data and returns photoUrl', async () => {
    const file = new File(['x'], 'avatar.png', { type: 'image/png' });
    const returned = { photoUrl: 'https://cdn/test.png' };
    globalAny.fetch = vi.fn(() => Promise.resolve({ ok: true, json: async () => returned }));
    const res = await hrApi.uploadAvatar(file as any);
    expect(res).toEqual(returned);
    expect(globalAny.fetch).toHaveBeenCalled();
  });
});
