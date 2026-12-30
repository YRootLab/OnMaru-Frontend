// @vitest-environment jsdom

import { renderHook } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import type { IPresenceTransport } from '../../application/presence.port';
import { usePresenceRoom } from './usePresenceRoom';

it('closes the injected transport and releases subscriptions when changing rooms or unmounting', () => {
  const removeConnection = vi.fn();
  const removeSnapshot = vi.fn();
  const transport: IPresenceTransport = {
    connect: vi.fn(),
    close: vi.fn(),
    sendWarmth: vi.fn(),
    onConnectionChange: () => removeConnection,
    onSnapshot: () => removeSnapshot,
    onWarmth: () => () => {},
  };
  const view = renderHook(room => usePresenceRoom(room, transport), { initialProps: 'first' });
  view.rerender('second');
  expect(transport.close).toHaveBeenCalledTimes(1);
  expect(transport.connect).toHaveBeenLastCalledWith('second', expect.any(String));
  view.unmount();
  expect(removeConnection).toHaveBeenCalledTimes(2);
  expect(removeSnapshot).toHaveBeenCalledTimes(2);
  expect(transport.close).toHaveBeenCalledTimes(2);
});
