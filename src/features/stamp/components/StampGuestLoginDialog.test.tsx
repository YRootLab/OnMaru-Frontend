// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { StampGuestLoginDialog } from './StampGuestLoginDialog';

describe('guest stamp login dialog', () => {
  it('offers login and a dismissible public preview', () => {
    const onLogin = vi.fn();
    const onDismiss = vi.fn();
    render(<StampGuestLoginDialog onLogin={onLogin} onDismiss={onDismiss} />);
    expect(screen.getByRole('dialog')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '나중에 로그인하고 둘러보기' }));
    expect(onDismiss).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole('button', { name: '카카오로 로그인' }));
    expect(onLogin).toHaveBeenCalledOnce();
  });
});
