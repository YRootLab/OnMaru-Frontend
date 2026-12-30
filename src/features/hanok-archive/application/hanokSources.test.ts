import { expect, it, vi } from 'vitest';
import { getHanokDetail } from './getHanokDetail';
import { createScreenHanokService } from './screenHanok';

it('uses the supplied tour source and default content type when backend detail is empty', async () => {
  const backend = vi.fn(async () => ({
    placeId: 'a', name: 'A', address: '', description: '', coordinates: { lat: 35, lng: 127 },
    images: [], contentTags: [],
  }));
  const tour = vi.fn(async () => ({
    overview: 'Overview', homepage: null, tel: null, addr1: 'Main', addr2: 'Street',
    images: [], mapx: 127, mapy: 35, intro: {},
  }));
  const detail = await getHanokDetail({ backend, tour }, 'a');
  expect(backend).toHaveBeenCalledWith('a');
  expect(tour).toHaveBeenCalledExactlyOnceWith('a', '12');
  expect(detail).toMatchObject({ source: 'TourAPI', overview: 'Overview', addr: 'Main Street' });
});

it('preserves filters on an empty catalog and propagates failed save mutations', async () => {
  const fallback = vi.fn(() => []);
  const save = vi.fn(async () => {});
  const unsave = vi.fn(async () => { throw new Error('denied'); });
  const service = createScreenHanokService({ list: async () => [], fallback, save, unsave });
  await service.getScreenHanoks({ region: 'Seoul' });
  expect(fallback).toHaveBeenCalledWith({ region: 'Seoul' });
  await expect(service.toggleSavePlace('a', false)).resolves.toBe(true);
  expect(save).toHaveBeenCalledExactlyOnceWith('a');
  await expect(service.toggleSavePlace('a', true)).rejects.toThrow('denied');
  expect(unsave).toHaveBeenCalledExactlyOnceWith('a');
});
