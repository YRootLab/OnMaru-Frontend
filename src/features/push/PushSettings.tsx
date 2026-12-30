'use client';

import { useEffect, useState } from 'react';
import { disablePush, enablePush, getConfiguration } from './device';

export function PushSettings() {
  const [config, setConfig] = useState<{ manager: PushManager; key: string }>();
  const [active, setActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window)) return;
    let disposed = false;
    async function initialize() {
      const { publicKey } = await getConfiguration();
      if (disposed || !publicKey) return;
      await navigator.serviceWorker.register('/onmaru-push.js');
      const { pushManager } = await navigator.serviceWorker.ready;
      const subscription = await pushManager.getSubscription();
      if (!disposed) {
        setActive(Boolean(subscription));
        setConfig({ manager: pushManager, key: publicKey });
      }
    }
    void initialize().catch(() => setMessage('이 기기에서 알림 설정을 불러올 수 없어요.'));
    return () => { disposed = true; };
  }, []);

  async function toggle() {
    if (!config || busy) return;
    setBusy(true);
    try {
      if (active) await disablePush(config.manager);
      else {
        if (await Notification.requestPermission() !== 'granted') {
          setMessage('브라우저 설정에서 알림을 허용한 후 다시 시도해 주세요.');
          return;
        }
        await enablePush(config.manager, config.key);
      }
      setMessage(active ? '알림을 껐어요.' : '이 기기에서 알림을 받아요.');
      setActive(!active);
    } catch {
      setMessage('알림 설정을 변경하지 못했어요. 다시 시도해 주세요.');
    } finally {
      setBusy(false);
    }
  }

  if (!config) return null;
  return (
    <section aria-label="여행 알림" style={{ width: '100%', marginTop: 16, fontSize: 13 }}>
      <button type="button" aria-pressed={active} disabled={busy} onClick={toggle}
        style={{ minHeight: 44, color: 'inherit', fontWeight: 600 }}>
        {busy ? '변경 중…' : active ? '이 기기 알림 끄기' : '이 기기에서 여행 알림 받기'}
      </button>
      <p>주간 추천, 저장한 장소의 새 후기와 주변 축제, 동행의 일정 변경과 첫 방문 예정 알림을 받아요.</p>
      <span role="status">{message}</span>
    </section>
  );
}
