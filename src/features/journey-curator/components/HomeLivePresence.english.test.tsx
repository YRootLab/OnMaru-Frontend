// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import english from '../../../../messages/en.json';
import HomeLivePresence from './HomeLivePresence';

vi.mock('@/features/realtime-presence', () => ({
  createConfiguredPresenceTransport: () => ({}),
  ROOM_ID_HANOK_ARCHIVE: 'hanok',
}));
vi.mock('@/features/realtime-presence/public/widgets', () => ({
  usePresenceRoom: () => ({connection:'connected',snapshot:{activeCount:2,todayVisitors:4}}),
}));
afterEach(cleanup);

it('renders the live section title, subtitle and visitor data entirely in English', async () => {
  render(<NextIntlClientProvider locale="en" messages={english}><HomeLivePresence /></NextIntlClientProvider>);
  expect(await screen.findByRole('heading',{name:'OnMaru right now'})).toBeTruthy();
  expect(screen.getByText('People exploring with you at this moment.')).toBeTruthy();
  expect(screen.getByText('2 people are exploring together')).toBeTruthy();
  expect(screen.getByText('4 visitors today')).toBeTruthy();
  expect(screen.queryByText('지금 온마루')).toBeNull();
});

