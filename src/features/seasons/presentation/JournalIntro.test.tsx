// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import JournalIntro from './JournalIntro';

describe('JournalIntro', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    window.sessionStorage.clear();
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: false, addListener: vi.fn(), removeListener: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  });
  afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });

  it('lets the visitor skip the opening', () => {
    render(<JournalIntro />);
    fireEvent.click(screen.getByRole('button', { name: '인트로 건너뛰기' }));
    expect(screen.getByText('한옥은 오늘도 살아갑니다.')).toBeTruthy();
  });

  it('finishes the four-scene sequence within twelve seconds', () => {
    render(<JournalIntro />);
    act(() => vi.advanceTimersByTime(10_000));
    expect(screen.getByText('한옥은 오늘도 살아갑니다.')).toBeTruthy();
  });

  it('shows the final state immediately for reduced motion', () => {
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: true, addListener: vi.fn(), removeListener: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn() }));
    render(<JournalIntro />);
    expect(screen.getByText('한옥은 오늘도 살아갑니다.')).toBeTruthy();
  });

  it('does not replay after a visitor has skipped the opening', () => {
    const first = render(<JournalIntro />);
    fireEvent.click(screen.getByRole('button', { name: '인트로 건너뛰기' }));
    first.unmount();

    render(<JournalIntro />);
    expect(screen.getByText('한옥은 오늘도 살아갑니다.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: '인트로 건너뛰기' })).toBeNull();
  });

  it('does not replay after the opening completes naturally', () => {
    const first = render(<JournalIntro />);
    act(() => vi.advanceTimersByTime(8_000));
    first.unmount();

    render(<JournalIntro />);
    expect(screen.getByText('한옥은 오늘도 살아갑니다.')).toBeTruthy();
  });
});
