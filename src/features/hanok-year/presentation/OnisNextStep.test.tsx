// @vitest-environment jsdom

import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { HanokEncounter } from '../application/buildHanokEncounters';
import OnisNextStep from './OnisNextStep';

vi.mock('next/image', () => ({ default: (props: React.ImgHTMLAttributes<HTMLImageElement>) => <img {...props} alt={props.alt ?? ''} /> }));
afterEach(cleanup);

const encounters: HanokEncounter[] = [
  { id: 'yangdong', month: 4, village: '경주 양동마을', placeName: '송첨종택', image: '/a.jpg', region: '경북', observation: '언덕', question: '어떻게 만날까?', archiveHref: '/hanok?q=송첨종택#hanok-grid', storyHref: '#month-4', heritageHref: 'https://whc.unesco.org/en/list/1324' },
  { id: 'hahoe', month: 7, village: '안동 하회마을', placeName: '북촌댁', image: '/b.jpg', region: '경북', observation: '강', question: '무엇을 남겼을까?', archiveHref: '/hanok?q=북촌댁#hanok-grid', storyHref: '#month-7', heritageHref: 'https://whc.unesco.org/en/list/1324' },
];

describe('OnisNextStep', () => {
  it('switches place-specific routes and clearly labels the partner invitation as a proposal', () => {
    render(<OnisNextStep encounters={encounters} />);
    expect(screen.getByRole('heading', { name: '경주 양동마을' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /안동 하회마을/ }));
    expect(screen.getByRole('heading', { name: '안동 하회마을' })).toBeTruthy();
    expect(screen.getByRole('link', { name: /온마루 장소 정보/ }).getAttribute('href')).toContain('북촌댁');
    expect(screen.getByText(/현재는 제안 접수 단계입니다/)).toBeTruthy();
    expect(screen.getByRole('link', { name: /지역 이야기 제안하기/ }).getAttribute('href')).toMatch(/^mailto:contact@onmaru.kr/);
  });
});
