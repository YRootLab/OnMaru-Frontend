import { expect, it, vi } from 'vitest';
import { createDiscoveryUseCases, type DiscoverySource } from './useCases';

it('uses the injected source for filters and selects the opposite save action', async () => {
  const source: DiscoverySource = {
    fetchDiscoveryTopics: vi.fn(),
    fetchDiscoveryPlaces: vi.fn().mockResolvedValue({ items: [] }),
    fetchDiscoveryPlaceDetail: vi.fn(),
    fetchDiscoveryWorks: vi.fn(),
    fetchDiscoveryWorkDetail: vi.fn(),
    fetchKContents: vi.fn(),
    savePlace: vi.fn(),
    unsavePlace: vi.fn(),
  };
  const discovery = createDiscoveryUseCases(source);
  await discovery.getDiscoveryPlaces({ limit: 3 });
  expect(source.fetchDiscoveryPlaces).toHaveBeenCalledWith({ limit: 3 });
  await discovery.togglePlaceSave('new', false);
  await discovery.togglePlaceSave('old', true);
  expect(source.savePlace).toHaveBeenCalledWith('new');
  expect(source.unsavePlace).toHaveBeenCalledWith('old');
});
