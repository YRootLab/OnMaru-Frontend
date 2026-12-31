// @vitest-environment jsdom
import { NextIntlClientProvider } from 'next-intl';
import ko from '../../../../messages/ko.json';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { StampGuestLoginDialog } from './StampGuestLoginDialog';

describe('guest stamp login dialog', () => {
  it('offers login and a dismissible public preview', () => {
    const prototype = HTMLDialogElement.prototype;
    const showModal = Object.getOwnPropertyDescriptor(prototype, 'showModal');
    const close = Object.getOwnPropertyDescriptor(prototype, 'close');
    Object.defineProperties(prototype, {
      showModal: { configurable: true, value(this: HTMLDialogElement) { this.open = true; } },
      close: { configurable: true, value(this: HTMLDialogElement) { this.open = false; } },
    });
    const onLogin = vi.fn();
    const onDismiss = vi.fn();
    const { unmount } = render(<NextIntlClientProvider locale="ko" messages={ko}><StampGuestLoginDialog onLogin={onLogin} onDismiss={onDismiss} /></NextIntlClientProvider>);
    try {
      const dialog = screen.getByRole('dialog');
      const preview = screen.getByRole('button', { name: '나중에 로그인하고 둘러보기' });
      fireEvent.click(screen.getByRole('button', { name: '로그인하기' }));
      expect(onLogin).toHaveBeenCalledOnce();
      fireEvent(dialog, new Event('cancel', { cancelable: true }));
      expect(onDismiss).toHaveBeenCalledOnce();
      expect((dialog as HTMLDialogElement).open).toBe(false);
      expect(preview.textContent).toBe('나중에 로그인하고 둘러보기');
    } finally {
      unmount();
      if (showModal) Object.defineProperty(prototype, 'showModal', showModal);
      else Reflect.deleteProperty(prototype, 'showModal');
      if (close) Object.defineProperty(prototype, 'close', close);
      else Reflect.deleteProperty(prototype, 'close');
    }
  });
});
