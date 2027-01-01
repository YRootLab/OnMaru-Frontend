// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { PlannerLocaleProvider } from './locale';
import Planner from './Planner';

vi.mock('@/i18n/navigation', () => ({ Link: () => null }));
vi.mock('./PlannerMap', () => ({ PlannerMap: () => null }));
afterEach(cleanup);

it('treats the default trip name as unnamed until one is typed', () => {
  render(
    <Planner
      initial={{ id: 'p', title: '새 여행', start: '2027-01-16', days: 1, colors: [], stops: [] }}
      services={{} as never}
      api={{} as never}
      loginHref="/"
    />,
  );
  const edit = () => {
    fireEvent.click(screen.getByRole('button', { name: /이름 수정$/ }));
    return screen.getByRole<HTMLInputElement>('textbox', { name: '여행 제목' });
  };
  let input = edit();
  expect(input.value).toBe('');
  expect(input.placeholder).toBe('여행 이름을 지어주세요');
  fireEvent.blur(input);
  expect(screen.getByRole('button', { name: '여행 이름을 지어주세요 · 이름 수정' })).toBeTruthy();
  input = edit();
  fireEvent.change(input, { target: { value: '경주 여행' } });
  fireEvent.blur(input);
  expect(edit().value).toBe('경주 여행');
});


it.each(['en', 'ja', 'zh'])('renders %s immediately and preserves user text', async locale => {
  const { default: messages } = await import(`../../../../messages/planner/${locale}.json`);
  const trip = (title: string) => (
    <PlannerLocaleProvider locale={locale} messages={messages}>
      <Planner
        initial={{ id: 'p', title, start: '2027-01-16', days: 1, colors: [], stops: [] }}
        services={{} as never}
        api={{} as never}
        loginHref="/"
      />
    </PlannerLocaleProvider>
  );
  const view = render(trip('새 여행'));
  expect(view.container.textContent).toContain(messages['여행 이름을 지어주세요']);
  expect(view.container.textContent).not.toMatch(/[가-힣]/);
  expect(view.container.querySelector('button[aria-pressed="true"] > small')?.parentElement?.textContent).toMatch(/16$/);
  const prototype = HTMLDialogElement.prototype;
  const { showModal, close } = prototype;
  try {
    prototype.showModal = function () { this.open = true; };
    prototype.close = function () { this.open = false; };
    fireEvent.click(screen.getByText(messages['플래너 메뉴']));
    expect(screen.getByRole('dialog').textContent).not.toMatch(/[가-힣]/);
  } finally {
    view.unmount();
    Object.assign(prototype, { showModal, close });
  }
  render(trip('여행 날짜'));
  expect(screen.getAllByText('여행 날짜').length).toBeGreaterThan(0);
});
