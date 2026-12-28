import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { getStampArtwork, STAMP_CODES } from '@/features/stamp/presentation/stampArtwork';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return STAMP_CODES.map((code) => ({ filename: `${code}.svg` }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ filename: string }> }) {
  const { filename } = await params;
  const source = filename.endsWith('.svg') ? getStampArtwork(filename.slice(0, -4), true) : null;
  if (!source) return new Response(null, { status: 404 });

  const svg = await readFile(join(process.cwd(), 'public', source), 'utf8').catch(() => null);
  const image = svg?.match(/<image width="86" height="86" href="(data:image\/png;base64,[A-Za-z0-9+/=]+)"\s*\/>/)?.[1];
  if (!image) return new Response(null, { status: 404 });

  // Rebuild from the embedded PNG only, so no markup from the source is passed through.
  const derived = [
    '<svg width="86" height="86" viewBox="0 0 86 86" xmlns="http://www.w3.org/2000/svg">',
    '<defs><filter id="gray" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/></filter></defs>',
    `<image width="86" height="86" href="${image}" filter="url(#gray)"/>`,
    '</svg>',
  ].join('');
  return new Response(derived, {
    headers: {
      'Content-Type': 'image/svg+xml',
      'Cache-Control': 'public, max-age=3600, must-revalidate',
      'Content-Security-Policy': "default-src 'none'; img-src data:; sandbox",
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
