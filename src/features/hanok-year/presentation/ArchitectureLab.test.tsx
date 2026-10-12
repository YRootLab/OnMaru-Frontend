// @vitest-environment jsdom

import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import ArchitectureLab from './ArchitectureLab';

afterEach(cleanup);

describe('ArchitectureLab', () => {
  it('introduces the builder’s decisions with attributed sources', () => {
    render(<ArchitectureLab />);
    expect(screen.getByRole('heading', { name: /한옥을 지은 사람은/ })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /집보다 먼저/ })).toBeTruthy();
    expect(screen.getByRole('link', { name: /근거 자료 · UNESCO/ }).getAttribute('href')).toContain('ich.unesco.org');
    expect(screen.queryByText('겨울의 낮은 해')).toBeNull();
  });

  it('switches between material and long-term care without duplicating the eaves interaction', () => {
    render(<ArchitectureLab />);
    fireEvent.click(screen.getByRole('tab', { name: /나무를 살피다/ }));
    expect(screen.getByRole('heading', { name: /나무를 골랐다/ })).toBeTruthy();
    expect(screen.getByRole('tab', { name: /나무를 살피다/ }).getAttribute('aria-selected')).toBe('true');
    fireEvent.click(screen.getByRole('tab', { name: /이어 돌보다/ }));
    expect(screen.getByRole('heading', { name: /완공은 끝이 아니라/ })).toBeTruthy();
    expect(screen.getByRole('link', { name: /한옥마루 3D 구조 체험/ }).getAttribute('href')).toBe('/hanok#hanok-structure');
  });
});
