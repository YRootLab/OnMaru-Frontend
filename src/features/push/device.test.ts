import { expect, it, vi } from 'vitest';
import { apiRequest } from '@/lib/api/client';
import { enablePush, disablePush } from './device';

vi.mock('@/lib/api/client', () => ({ apiRequest: vi.fn() }));

it('rolls back failed registration and revokes on the server before local removal', async () => {
  const unsubscribe = vi.fn();
  const subscription = { endpoint: 'https://example.org', unsubscribe, toJSON: () => ({ keys: { p256dh: 'p', auth: 'a' } }) };
  const manager = { getSubscription: vi.fn().mockResolvedValueOnce(null).mockResolvedValue(subscription),
    subscribe: vi.fn().mockResolvedValue(subscription) } as unknown as PushManager;
  vi.mocked(apiRequest).mockRejectedValueOnce(new Error('offline'));
  await expect(enablePush(manager, 'key')).rejects.toThrow('offline');
  expect(unsubscribe).toHaveBeenCalledTimes(1);
  await enablePush(manager, 'key');
  expect(apiRequest).toHaveBeenCalledWith('/me/web-push', expect.objectContaining({ csrf: true, method: 'PUT' }));
  expect(manager.subscribe).toHaveBeenCalledTimes(1);
  vi.mocked(apiRequest).mockRejectedValueOnce(new Error('offline'));
  await expect(disablePush(manager)).rejects.toThrow('offline');
  expect(unsubscribe).toHaveBeenCalledTimes(1);
  await disablePush(manager);
  expect(unsubscribe).toHaveBeenCalledTimes(2);
});
