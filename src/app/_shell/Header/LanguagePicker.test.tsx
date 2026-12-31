// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { expect, it, vi } from 'vitest';
import LanguagePicker from './LanguagePicker';

const replace = vi.hoisted(() => vi.fn());
vi.mock('@/i18n/navigation', () => ({
  useRouter: () => ({ replace }),
  usePathname: () => '/map',
}));

it('keeps filters and anchor when guests switch languages', () => {
  window.history.replaceState(null, '', '/en/map?category=hanok#place');
  render(
    <NextIntlClientProvider locale="en" messages={{ exploreCopy: { language: 'Language' } }}>
      <LanguagePicker />
    </NextIntlClientProvider>
  );
  const picker = screen.getByRole('combobox', { name: 'Language' });
  expect(screen.getAllByRole('option').map(option => option.textContent).sort())
    .toEqual(['한국어', 'English', '日本語', '简体中文'].sort());
  fireEvent.change(picker, { target: { value: 'ja' } });
  expect(replace).toHaveBeenCalledWith('/map?category=hanok#place', { locale: 'ja', scroll: false });
});
