// @vitest-environment jsdom
import { useState } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { Sheet } from './Parts';
import { Panel } from './VisitPanel';
import { ReviewDialog } from './ReviewDialog';

const prototype = HTMLDialogElement.prototype;
const originalShow = prototype.showModal;
const originalClose = prototype.close;
beforeEach(() => {
  prototype.showModal = function () {
    this.open = true;
    this.querySelector('button')?.focus();
  };
  prototype.close = function () {
    expect(this.isConnected).toBe(true);
    this.open = false;
    if (document.activeElement instanceof HTMLElement && this.contains(document.activeElement)) {
      document.activeElement.blur();
    }
  };
});
afterEach(() => {
  cleanup();
  prototype.showModal = originalShow;
  prototype.close = originalClose;
});

function Example() {
  const [open, show] = useState(false);
  const [nested, review] = useState(false);
  return (
    <>
      <button onClick={() => show(true)}>동행 관리</button>
      {open && (
        <Panel wide title="동행" close={() => show(false)}>
          <button onClick={() => review(true)}>계획표</button>
          {nested && (
            <ReviewDialog heading className="" title="검토" close={() => review(false)}>
              일정
            </ReviewDialog>
          )}
        </Panel>
      )}
    </>
  );
}

function press(name: string) {
  const trigger = screen.getByRole('button', { name });
  trigger.focus();
  fireEvent.click(trigger);
  return trigger;
}

it('returns focus to the team trigger after Escape', () => {
  render(<Example />);
  const team = press('동행 관리');
  fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
  expect(document.activeElement).toBe(team);
});

it('restores the parent trigger before returning to the outer trigger', () => {
  render(<Example />);
  const team = press('동행 관리');
  const plan = press('계획표');
  const nested = screen.getByRole('dialog', { name: '검토' });
  expect(fireEvent.keyDown(nested, { key: 'Escape' })).toBe(true);
  fireEvent(nested, new Event('cancel', { cancelable: true }));
  expect(document.activeElement).toBe(plan);
  press('닫기');
  expect(document.activeElement).toBe(team);
});

it('restores focus on native sheet cancellation', () => {
  const view = render(<button>장소 추가</button>);
  const trigger = screen.getByRole('button');
  trigger.focus();
  view.rerender(
    <>
      <button>장소 추가</button>
      <Sheet title="검색" close={() => view.rerender(<button>장소 추가</button>)}>장소</Sheet>
    </>,
  );
  fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }));
  expect(document.activeElement).toBe(trigger);
});
