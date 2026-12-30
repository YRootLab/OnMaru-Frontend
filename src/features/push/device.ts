import { apiRequest } from '@/lib/api/client';

const path = '/me/web-push';

export async function getConfiguration() {
  return apiRequest<{ publicKey: string }>(path, { cache: 'no-store' });
}

export async function enablePush(manager: PushManager, applicationServerKey: string) {
  const previous = await manager.getSubscription();
  const subscription = previous ?? await manager.subscribe({ userVisibleOnly: true, applicationServerKey });
  const { keys } = subscription.toJSON();
  try {
    await apiRequest(path, {
      method: 'PUT', csrf: true, retry: false,
      body: { endpoint: subscription.endpoint, p256dh: keys?.p256dh, auth: keys?.auth },
    });
  } catch (error) {
    if (!previous) await subscription.unsubscribe();
    throw error;
  }
}

export async function disablePush(manager: PushManager) {
  const subscription = await manager.getSubscription();
  if (!subscription) return;
  await apiRequest(path + '/unsubscribe', {
    method: 'POST', csrf: true, retry: false, body: { endpoint: subscription.endpoint },
  });
  await subscription.unsubscribe();
}
