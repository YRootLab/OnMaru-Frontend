// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { socialLetters } from '../infrastructure/socialLetters';
import JournalSocialDesk from './JournalSocialDesk';

afterEach(cleanup);

describe('JournalSocialDesk', () => {
  it('distinguishes OnMaru preview art from third-party post images', () => {
    render(<JournalSocialDesk letters={socialLetters} />);
    expect(screen.getByText(/카드 이미지는 온마루 자료/)).toBeTruthy();
    expect(screen.getByRole('link', { name: /Naver Blog: 고택과 종갓집/ }).getAttribute('href')).toContain('blog.naver.com');
  });
});
