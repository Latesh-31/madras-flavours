import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Madras Flavours',
    short_name: 'Madras Flavours',
    description: 'Tradition Packed South Indian Spices, Pure Turmeric, Cumin, Coriander, Pepper & Heritage Masalas.',
    start_url: '/',
    display: 'standalone',
    background_color: '#1a130e',
    theme_color: '#d97706',
    icons: [
      {
        src: '/images/logo.png',
        sizes: 'any',
        type: 'image/png',
      },
    ],
  };
}
