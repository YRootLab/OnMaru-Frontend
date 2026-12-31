// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { bindSheetDrag } from './sheetDrag';

let list: HTMLElement, title: HTMLElement, workspace: HTMLElement, clear: () => void;
const collapse = vi.fn((v: boolean) => void (workspace.dataset.collapsed = String(v)));
beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  document.body.innerHTML =
    '<div data-collapsed="false"><section><h1></h1><div data-lenis-prevent></div></section></div>';
  workspace = document.body.firstElementChild as HTMLElement;
  const panel = workspace.firstElementChild as HTMLElement;
  [title, list] = [...panel.children] as HTMLElement[];
  Object.defineProperty(panel, 'offsetHeight', { value: 500 });
  collapse.mockClear();
  clear = bindSheetDrag(panel, collapse);
});
afterEach(() => {
  clear();
  vi.unstubAllGlobals();
});
function fire(target: Element, type: string, x: number, y: number, fingers = 1) {
  const e = new Event(type, { bubbles: true, cancelable: true });
  const touch = Array(fingers).fill({ clientX: x, clientY: y });
  Object.assign(e, { touches: type === 'touchend' ? [] : touch, changedTouches: touch });
  target.dispatchEvent(e);
}
function swipe(target: Element, dy: number, dx = 0) {
  fire(target, 'touchstart', 100, 300);
  fire(target, 'touchmove', 100 + dx, 300 + dy);
  fire(target, 'touchend', 100 + dx, 300 + dy);
}
it('returns to where it was when a second finger lands', () => {
  fire(title, 'touchstart', 100, 300);
  fire(title, 'touchmove', 100, 400);
  expect(workspace.style.getPropertyValue('--drag')).toBe('400px');
  fire(title, 'touchstart', 100, 400, 2);
  fire(title, 'touchend', 100, 400);
  expect(workspace.style.getPropertyValue('--drag')).toBe('');
  expect(workspace.dataset.dragging).toBeUndefined();
  expect(workspace.dataset.collapsed).toBe('false');
});
it('folds when pulled down and opens when pulled up', () => {
  swipe(title, 200);
  expect(workspace.dataset.collapsed).toBe('true');
  swipe(title, -200);
  expect(workspace.dataset.collapsed).toBe('false');
  expect(workspace.style.getPropertyValue('--drag')).toBe('');
});
it('leaves list scrolling and date strip swipes alone', () => {
  list.scrollTop = 40;
  swipe(list, 200);
  list.scrollTop = 0;
  swipe(list, -200);
  swipe(title, 20, 200);
  expect(collapse).not.toHaveBeenCalled();
  swipe(list, 200);
  expect(workspace.dataset.collapsed).toBe('true');
});
