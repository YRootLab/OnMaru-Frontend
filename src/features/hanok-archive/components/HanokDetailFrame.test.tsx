// @vitest-environment jsdom

import React from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import messages from '../../../../messages/ko.json';
import HanokDetailFrame from './HanokDetailFrame';

afterEach(cleanup);

function show(kind: 'stay' | 'dogam', image: string | null, photos?: string[]) {
  const onClose = vi.fn();
  const onBookmark = vi.fn();
  render(
    <NextIntlClientProvider locale="ko" messages={messages}>
      <HanokDetailFrame
        kind={kind}
        place={{ name: '온재', region: '서울', hasImage: Boolean(image), image }}
        photos={photos}
        onClose={onClose}
        onBookmark={onBookmark}
        bookmarked={false}
        actions={<a href="#directions">길찾기</a>}
      >
        <p>상세 설명</p>
      </HanokDetailFrame>
    </NextIntlClientProvider>,
  );
  return { onClose, onBookmark };
}

it.each([
  ['stay', '숙소 사진 (2장)', '숙소 저장'],
  ['dogam', '사진 둘러보기 (2장)', '도감에 저장'],
] as const)('keeps the %s selection separate from lightbox navigation', async (kind, title, save) => {
  const { onClose, onBookmark } = show(kind, '/cover.jpg', [' /cover.jpg ', '/second.jpg']);
  expect(screen.getByText(title)).toBeTruthy();
  fireEvent.click(screen.getByAltText('온재 사진 2'));
  expect(screen.getByText('2 / 2')).toBeTruthy();
  fireEvent.click(screen.getByLabelText('다음 사진'));
  expect(screen.getByAltText('온재 확대 사진').getAttribute('src')).toBe('/cover.jpg');
  fireEvent.click(screen.getByLabelText('이전 사진'));
  expect(screen.getByText('2 / 2')).toBeTruthy();
  fireEvent.click(screen.getByLabelText('다음 사진'));
  fireEvent.click(screen.getByLabelText('사진 닫기'));
  await waitFor(() => expect(screen.queryByLabelText('사진 닫기')).toBeNull());
  fireEvent.click(screen.getByText('사진 크게 보기'));
  expect(screen.getByAltText('온재 확대 사진').getAttribute('src')).toBe('/second.jpg');
  expect(onClose).not.toHaveBeenCalled();
  fireEvent.click(screen.getByTitle(save));
  expect(onBookmark).toHaveBeenCalledOnce();
  fireEvent.click(screen.getByLabelText('닫기'));
  expect(onClose).toHaveBeenCalledOnce();
});

it('shows a single detail photo without thumbnails or arrows', () => {
  show('stay', null, ['/only.jpg']);
  expect(screen.queryByAltText('온재 사진 1')).toBeNull();
  fireEvent.click(screen.getByText('사진 크게 보기'));
  expect(screen.getByText('1 / 1')).toBeTruthy();
  expect(screen.queryByLabelText('다음 사진')).toBeNull();
  expect(screen.queryByLabelText('이전 사진')).toBeNull();
});

it('omits zoom when there are no photos', () => {
  show('dogam', null);
  expect(screen.queryByText('사진 크게 보기')).toBeNull();
});
