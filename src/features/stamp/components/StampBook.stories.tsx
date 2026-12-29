import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type { StampCollectionView } from '../domain/models';
import { STAMP_DEFINITIONS } from '../data/stampDefs';
import { StampBookView } from './StampBook';

const collectedIds = new Set(['stamp_bukchon', 'stamp_eunpyeong', 'stamp_jeonju']);

const collection: StampCollectionView = {
  summary: {
    collectedCount: 3,
    totalCount: 12,
    visitedRegionCount: 2,
    requiredRegionCount: 5,
    completionRate: 25,
  },
  stamps: STAMP_DEFINITIONS.map((stamp) => ({
    ...stamp,
    collected: collectedIds.has(stamp.id)
      ? {
          stampId: stamp.id,
          placeId: `preview-${stamp.id}`,
          placeName: stamp.name,
          collectedAt: '2026-12-28T00:00:00.000Z',
          rarity: stamp.rarity,
        }
      : null,
  })),
};

const meta = {
  title: 'Stamp/StampBook',
  component: StampBookView,
  parameters: {
    layout: 'fullscreen',
  },
  args: {
    collection,
    activeModalStamp: null,
    onOpenStamp: () => undefined,
    onCloseStamp: () => undefined,
  },
} satisfies Meta<typeof StampBookView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FigmaDesktop: Story = {};

export const NightConditionModal: Story = {
  args: {
    activeModalStamp: STAMP_DEFINITIONS.find((stamp) => stamp.id === 'stamp_night_hanok') ?? null,
  },
};
