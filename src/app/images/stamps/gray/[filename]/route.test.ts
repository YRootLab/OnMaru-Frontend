import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import { STAMP_CODES } from '@/features/stamp/presentation/stampArtwork';
import { GET, generateStaticParams } from './route';

describe('derived gray stamp assets', () => {
  it('prerenders exactly one gray variant for every canonical stamp code', () => {
    expect(generateStaticParams()).toEqual(STAMP_CODES.map((code) => ({ filename: `${code}.svg` })));
  });

  it.each(STAMP_CODES)('renders %s as an 86×86 gray SVG with the original embedded art', async (code) => {
    const filename = `${code}.svg`;
    const original = await readFile(`public/images/stamps/${filename}`, 'utf8');
    const request = new Request(`https://example.test/images/stamps/gray/${filename}`);
    const response = await GET(request, { params: Promise.resolve({ filename }) });
    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toBe('image/svg+xml');
    const derived = await response.text();
    expect(derived).toContain('width="86" height="86" viewBox="0 0 86 86"');
    expect(derived).toContain('type="saturate" values="0"');
    expect(derived).toContain('filter="url(#gray)"');
    expect(derived.match(/data:image\/png;base64,[A-Za-z0-9+/=]+/)?.[0])
      .toBe(original.match(/data:image\/png;base64,[A-Za-z0-9+/=]+/)?.[0]);
  });

  it('returns 404 for unknown codes and reward codes', async () => {
    const request = new Request('https://example.test/images/stamps/gray/unknown.svg');
    for (const filename of ['unknown.svg', 'smile_profile.svg', '../stamp_bukchon.svg']) {
      const response = await GET(request, { params: Promise.resolve({ filename }) });
      expect(response.status).toBe(404);
    }
  });
});
