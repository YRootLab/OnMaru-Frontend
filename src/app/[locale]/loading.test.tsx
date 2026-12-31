// @vitest-environment jsdom
import { NextIntlClientProvider } from 'next-intl';
import messages from '../../../messages/ko.json';

import React from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import styles from '@/app/_shell/RouteSkeleton/RouteSkeleton.module.css';
import Loading from './loading';

describe('global route loading footprint', () => {
  afterEach(cleanup);

  it('reserves a viewport in document flow so the footer stays below the initial screen', () => {
    render(<NextIntlClientProvider locale="ko" messages={messages}><Loading /></NextIntlClientProvider>);

    const status = screen.getByRole('status', { name: '화면 불러오는 중' });
    expect(status.getAttribute('aria-busy')).toBe('true');
    expect(screen.queryByText('페이지 로딩 중')).toBeNull();
    expect(status.classList.contains(styles.root)).toBe(true);

    // jsdom에서는 CSS 모듈을 주입하지 않으므로 실제 루트 규칙을 확인한다.
    const css = readFileSync('src/app/_shell/RouteSkeleton/RouteSkeleton.module.css', 'utf8');
    const root = css.match(/\.root\s*\{([^}]+)\}/)?.[1] ?? '';
    expect(root).not.toMatch(/position:\s*(fixed|absolute)/);
    expect(root).toMatch(/min-height:\s*100dvh/);
    expect(root).toMatch(/width:\s*min\(1140px,\s*calc\(100% - 32px\)\)/);
  });
});
