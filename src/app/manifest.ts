import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: '온마루', short_name: '온마루', start_url: '/ko', scope: '/', display: 'standalone',
    theme_color: '#164d3a', background_color: '#ffffff',
    icons: [{ src: '/icon/hanok.svg', sizes: 'any', type: 'image/svg+xml' }],
  };
}
