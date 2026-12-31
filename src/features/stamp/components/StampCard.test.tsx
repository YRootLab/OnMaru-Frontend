// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import fixtures from '../infrastructure/__fixtures__/stampContract.json';
import type { StampCatalogResponse } from '../domain/models';
import { mergeStampCatalog } from '../domain/stampRules';
import StampCard from './StampCard';

vi.mock('next-intl', () => ({useLocale: () => 'ko'}));
vi.mock('../utils/sound', () => ({ stampAudio: { playMapClickSound: vi.fn() } }));
afterEach(cleanup);

describe('stamp card artwork boundaries', () => {
  const stamp = mergeStampCatalog(fixtures.catalog as StampCatalogResponse, null).stamps[0];

  it('switches from the gray SVG to color on acquisition and falls back to seal text on error', () => {
    const { container, rerender } = render(<StampCard stamp={stamp} onClick={() => undefined} />);
    expect(screen.getByRole('button', { name: /북촌 한옥마을 인장.*미획득/ })).toBeDefined();
    const image = container.querySelector('img')!;
    expect(new URL(image.src).pathname).toBe('/images/stamps/gray/stamp_bukchon.svg');
    rerender(<StampCard stamp={stamp} collected={{
      stampId: stamp.id, placeId: '', placeName: '', collectedAt: '2026-12-28T10:30:00Z', rarity: stamp.rarity,
    }} onClick={() => undefined} />);
    expect(new URL(container.querySelector('img')!.src).pathname).toBe('/images/stamps/stamp_bukchon.svg');
    expect(screen.getByRole('button', { name: /북촌 한옥마을 인장.*획득 완료/ })).toBeDefined();
    fireEvent.error(container.querySelector('img')!);
    expect(screen.getByText(stamp.sealText)).toBeDefined();
    expect(container.querySelector('img')).toBeNull();
  });

  it('shows seal text for an unmapped code and hides personal state for guests', () => {
    const { container } = render(<StampCard stamp={{ ...stamp, id: 'stamp_unmapped' }}
      personalStateLocked onClick={() => undefined} />);
    expect(screen.getByText(stamp.sealText)).toBeDefined();
    expect(screen.getByRole('button', { name: /로그인 후 획득 상태 확인/ })).toBeDefined();
    expect(container.querySelector('img')).toBeNull();
  });
});

vi.mock('@/i18n/useExploreCopy', async () => {
  const { createTranslator } = await vi.importActual<typeof import('next-intl')>('next-intl');
  const messages = (await import('../../../../messages/ko.json')).default;
  return {useExploreCopy: () => createTranslator({locale:'ko', messages, namespace:'exploreCopy'})};
});
