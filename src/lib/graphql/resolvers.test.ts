import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  fetchBackendHanokPage: vi.fn(),
  getHanokDetail: vi.fn(),
  fetchDiscoveryPlaces: vi.fn(),
  fetchDiscoveryPlaceDetail: vi.fn(),
  fetchDiscoveryWorks: vi.fn(),
  fetchDiscoveryWorkDetail: vi.fn(),
}));

vi.mock('@/features/hanok-archive/infrastructure/backendHanokSource', () => ({
  fetchBackendHanokPage: mocks.fetchBackendHanokPage,
}));
vi.mock('@/features/hanok-archive/services/hanokDetail.service', () => ({
  HanokDetailService: { getHanokDetail: mocks.getHanokDetail },
}));
vi.mock('@/features/k-culture-discovery/infrastructure/discoverySource', () => ({
  fetchDiscoveryPlaces: mocks.fetchDiscoveryPlaces,
  fetchDiscoveryPlaceDetail: mocks.fetchDiscoveryPlaceDetail,
  fetchDiscoveryWorks: mocks.fetchDiscoveryWorks,
  fetchDiscoveryWorkDetail: mocks.fetchDiscoveryWorkDetail,
}));

import { resolvers } from './resolvers';

describe('GraphQL resolvers', () => {
  beforeEach(() => vi.clearAllMocks());

  it('maps one paginated hanok page to every requested GraphQL field', async () => {
    mocks.fetchBackendHanokPage.mockResolvedValue({
      items: [{ placeId: 'p-1', name: 'Hanok', regionName: 'Seoul', category: 'HANOK', tags: ['heritage'], addr: 'Seoul', lat: 37, lng: 127, thumbnailUrl: '/p.png', summary: 'Summary' }],
      hasMore: true,
      nextCursor: 'next',
    });

    await expect(resolvers.Query.hanoks(null, { cursor: 'start', limit: 12 })).resolves.toEqual({
      items: [{ id: 'p-1', name: 'Hanok', region: 'Seoul', address: 'Seoul', lat: 37, lng: 127, type: 'HANOK', badges: ['heritage'], image: '/p.png', summary: 'Summary' }],
      hasMore: true,
      nextCursor: 'next',
    });
    expect(mocks.fetchBackendHanokPage).toHaveBeenCalledWith({ cursor: 'start', limit: 12 });
  });

  it('forwards validated discovery filters and preserves full matching counts', async () => {
    mocks.fetchDiscoveryPlaces.mockResolvedValue({ items: [], matchingPlaceCount: 48, hasMore: true, nextCursor: 'next' });
    mocks.fetchDiscoveryWorks.mockResolvedValue({ items: [], matchingWorkCount: 32, hasMore: true, nextCursor: 'work-next' });

    await expect(resolvers.Query.discoveryPlaces(null, { topicCode: 'K_DRAMA', type: 'DRAMA', cursor: 'place-next', limit: 5 }))
      .resolves.toEqual({ items: [], totalCount: 48, hasMore: true, nextCursor: 'next' });
    expect(mocks.fetchDiscoveryPlaces).toHaveBeenCalledWith({ topic: 'K_DRAMA', regionCode: undefined, placeRole: undefined, workId: undefined, type: 'DRAMA', sort: undefined, cursor: 'place-next', limit: 5 });

    await expect(resolvers.Query.works(null, { type: 'MOVIE', cursor: 'work-start', limit: 7 }))
      .resolves.toEqual({ items: [], totalCount: 32, hasMore: true, nextCursor: 'work-next' });
    expect(mocks.fetchDiscoveryWorks).toHaveBeenCalledWith({ type: 'MOVIE', q: undefined, releaseYear: undefined, sort: undefined, cursor: 'work-start', limit: 7 });
  });

  it('opens a home TourAPI place through its canonical detail when Discovery lacks it', async () => {
    mocks.fetchDiscoveryPlaceDetail.mockRejectedValue({ status: 404, code: 'NOT_FOUND' });
    mocks.getHanokDetail.mockResolvedValue({ item: { title: 'Geumseong Lasa' }, addr: 'Geoje',
      overview: 'A vintage cafe', images: ['https://example.com/photo.jpg'], lat: 34.8, lng: 128.5 });
    await expect(resolvers.Query.discoveryPlace(null, { id: 'p-tourapi-2892133' }, { locale: 'en' }))
      .resolves.toMatchObject({ placeId: 'p-tourapi-2892133', name: 'Geumseong Lasa', description: 'A vintage cafe' });
    expect(mocks.getHanokDetail).toHaveBeenLastCalledWith('p-tourapi-2892133', null, 'en');
  });

  it('returns null only for detail 404s and propagates other API errors', async () => {
    mocks.fetchDiscoveryPlaceDetail.mockRejectedValue({ status: 404, code: 'NOT_FOUND' });
    await expect(resolvers.Query.discoveryPlace(null, { id: 'missing' })).resolves.toBeNull();

    const unavailable = { status: 503, code: 'SERVICE_UNAVAILABLE' };
    mocks.fetchDiscoveryWorkDetail.mockRejectedValue(unavailable);
    await expect(resolvers.Query.work(null, { id: 'work-1' })).rejects.toBe(unavailable);
  });

  it('passes actual place-save state and work metadata through detail resolvers', async () => {
    mocks.fetchDiscoveryPlaceDetail.mockResolvedValue({
      placeId: 'place-1', name: 'Place', address: 'Address', description: 'Description', images: [],
      coordinates: null, saveAvailable: true, savedByMe: true,
    });
    mocks.fetchDiscoveryWorkDetail.mockResolvedValue({
      workId: 'work-1', canonicalTitle: 'Title', englishTitle: 'English', type: 'DRAMA', releaseYear: 2020,
      artists: [{ artistId: 'artist-1', name: 'Artist' }], workArtwork: '/art.png', publicPlaceCount: 9,
      workTags: ['period'], summaryPoints: [], officialPageUrl: null,
    });

    await expect(resolvers.Query.discoveryPlace(null, { id: 'place-1' })).resolves.toMatchObject({ saveAvailable: true, savedByMe: true });
    await expect(resolvers.Query.work(null, { id: 'work-1' })).resolves.toMatchObject({
      englishTitle: 'English', artists: [{ artistId: 'artist-1', name: 'Artist' }], publicPlaceCount: 9, workTags: ['period'],
    });
  });
});

it('forwards the selected English locale to the discovery REST source', async () => {
  mocks.fetchDiscoveryPlaceDetail.mockResolvedValue({
    placeId:'p1',name:'Quiet Hanok',address:'Seoul',description:'A hanok.',images:[],
    coordinates:null,saveAvailable:true,savedByMe:false,
  });
  const place=await resolvers.Query.discoveryPlace(null,{id:'p1'},{locale:'en'});
  expect(mocks.fetchDiscoveryPlaceDetail).toHaveBeenLastCalledWith('p1','en');
  expect(place?.name).toBe('Quiet Hanok');
});
