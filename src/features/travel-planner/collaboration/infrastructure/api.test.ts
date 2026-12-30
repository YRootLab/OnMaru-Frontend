// @vitest-environment jsdom
import { expect, it, vi } from 'vitest';
import { apiRequest } from '@/lib/api/client';
import { api } from './api';

vi.mock('@/lib/api/client', () => ({ apiRequest: vi.fn(), USE_MOCK: false }));

it.each(['inviteId', 'id'])('uses %s for revocation without persisting tokens', async (field) => {
  const room = crypto.randomUUID();
  const id = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + 60000).toISOString();
  const token = 'a'.repeat(43);
  vi.mocked(apiRequest).mockResolvedValueOnce({
    invite: { [field]: id, token, expiresAt },
  });
  expect(await api.invite(room)).toMatchObject({ id, token });
  expect(api.issued?.(room)).toEqual([{ id, expiresAt }]);
  await api.revoke(room, id);
  expect(apiRequest).toHaveBeenLastCalledWith(
    `/map-rooms/${room}/invites/${id}`,
    expect.objectContaining({ method: 'DELETE' }),
  );
  expect(api.issued?.(room)).toEqual([]);
});
