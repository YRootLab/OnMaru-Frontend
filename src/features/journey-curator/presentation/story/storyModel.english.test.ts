import { describe, expect, it } from 'vitest';
import { categoryLabel, mapHref, shortLocation } from './storyModel';

describe('English place presentation', () => {
  it('localizes categories without changing their identifiers', () => {
    expect(categoryLabel('HANOK_STAY', 'en')).toBe('Hanok stay');
    expect(categoryLabel('HANOK_STAY')).toBe('한옥스테이');
  });
  it('keeps English selected when opening the map', () => {
    const place = {ref:{id:'place-1',type:'PLACE' as const},title:'Quiet Hanok',category:'HANOK_STAY',address:'40-3 Bukchon-ro, Jongno-gu, Seoul',regionRef:{type:'REGION' as const,id:'seoul'},summary:null,image:null,location:null,sourceRefs:[],unavailableFields:[]};
    const url=mapHref(place,'en');
    expect(url).toMatch(/^\/en\/map\?/);
    expect(new URL(url,'https://onmaru.site').searchParams.get('id')).toBe('place-1');
    expect(shortLocation(place.address,'en')).toBe('Jongno-gu, Seoul');
  });
});

