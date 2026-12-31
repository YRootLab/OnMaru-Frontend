// @vitest-environment jsdom
import { NextIntlClientProvider } from 'next-intl';
import messages from '../../../messages/ko.json';

import React from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import Loading from './loading';

describe('global route loading footprint', () => {
  afterEach(cleanup);

  it('reserves a viewport in document flow so the footer stays below the initial screen', () => {
    render(<NextIntlClientProvider locale="ko" messages={messages}><Loading /></NextIntlClientProvider>);

    const status = screen.getByRole('status');
    expect(getComputedStyle(status).position).not.toBe('fixed');
    expect(getComputedStyle(status).width).toBe('100%');
    expect(getComputedStyle(status).minHeight).toBe('100dvh');
    expect(screen.getByRole('status', { name: '페이지 로딩 중' })).toBeTruthy();
  });
});
