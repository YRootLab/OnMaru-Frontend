// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Diary } from './Review';
import { example } from '../infrastructure/example';
import { diaries } from '../diary';

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  localStorage.clear();
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

it('confirms, reads four scenes, preserves every day and keeps previous entries after write failure', () => {
  const close = vi.fn();
  const view = render(<Diary plan={example} close={close} />);
  press('취소');
  expect(close).toHaveBeenCalledOnce();
  expect(diaries.open(example.id).remaining).toBe(3);
  press('1회 사용해 만들기');
  const saved = diaries.open(example.id);
  expect(saved.pages).toHaveLength(4);
  for (const stop of example.stops)
    expect(saved.pages.flatMap((p) => p.paragraphs).join(' ')).toContain(stop.name);
  press('다음 장');
  press('이전 장');
  for (let i = 0; i < 3; i++) press('다음 장');
  press('다시 만들기');
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw Error('Quota');
  });
  press('1회 사용해 만들기');
  expect(screen.getByRole('alert')).toBeTruthy();
  press('기존 일기 읽기');
  expect(diaries.open(example.id)).toEqual(saved);
  view.unmount();
  render(<Diary plan={example} close={close} />);
  expect(screen.getByText('다음 장')).toBeTruthy();
  expect(diaries.open(example.id).remaining).toBe(2);
});

it('does not spend an attempt on an empty trip and keeps the diary readable at the limit', () => {
  const view = render(<Diary plan={{ ...example, stops: [] }} close={vi.fn()} />);
  expect(screen.getByRole('status').textContent).toContain('장소');
  view.unmount();
  for (let i = 0; i < 3; i++) expect(diaries.generate(example)).toBeTruthy();
  expect(diaries.generate(example)).toBeNull();
  render(<Diary plan={example} close={vi.fn()} />);
  for (let i = 0; i < 3; i++) press('다음 장');
  press('다시 만들기');
  expect(screen.getByRole('status').textContent).toContain('다음 달');
  press('기존 일기 읽기');
  expect(screen.getByText('다 읽었어요')).toBeTruthy();
});
