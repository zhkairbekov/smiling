export interface GalleryPhoto {
  id: string;
  src: string;
  alt: string;
  aspect: 'portrait' | 'tall';
  width: number;
  height: number;
  focal?: string;
}

export interface SocialLink {
  id: 'instagram' | 'telegram' | 'whatsapp';
  label: string;
  handle: string;
  href: string;
}

export const PORTFOLIO_CONFIG = {
  actor: {
    nameDisplay: 'АЛМАТ',
    nameLatin: 'ALMAT',
    role: 'ACTOR / ARTIST',
    tagline: 'ACTOR. CREATIVE. OPEN TO NEW STORIES.',
    quote: 'Открыт к новым ролям, историям и творческим экспериментам.',
    year: new Date().getFullYear(),
  },
  hero: {
    image: '/media/hero-portrait.webp',
    alt: 'Алмат — актёрский портрет',
  },
  about: {
    title: 'BEHIND THE FACE.',
    image: '/media/about-portrait.webp',
    alt: 'Алмат — портрет крупным планом',
  },
  showreel: {
    title: 'IN MOTION.',
    poster: '/media/showreel-poster.webp',
    posterAlt: 'Кадр из актёрского шоурила Алмата',
    driveFileId: '1NY2PK3OCmCVQduhOVlIZCCa40rofl8Se',
    embedUrl:
      'https://drive.google.com/file/d/1NY2PK3OCmCVQduhOVlIZCCa40rofl8Se/preview',
    directUrl:
      'https://drive.google.com/file/d/1NY2PK3OCmCVQduhOVlIZCCa40rofl8Se/view?usp=drivesdk',
  },
  gallery: {
    title: 'SELECTED MOMENTS.',
    driveFolderUrl:
      'https://drive.google.com/drive/folders/1LP3RhjBQP4i83u4vclkXDHNF-31cCYCE',
    photos: [
      {
        id: '01',
        src: '/media/gallery-01.webp',
        alt: 'Алмат — драматический портрет в три четверти',
        aspect: 'portrait',
        width: 1400,
        height: 2100,
        focal: '50% 22%',
      },
      {
        id: '02',
        src: '/media/gallery-02.webp',
        alt: 'Алмат — портрет в полный рост в три четверти',
        aspect: 'tall',
        width: 1500,
        height: 2667,
        focal: '50% 18%',
      },
      {
        id: '03',
        src: '/media/gallery-03.webp',
        alt: 'Алмат — открытая улыбка',
        aspect: 'portrait',
        width: 1400,
        height: 2100,
        focal: '50% 24%',
      },
      {
        id: '04',
        src: '/media/gallery-04.webp',
        alt: 'Алмат — студийный профиль',
        aspect: 'portrait',
        width: 1400,
        height: 2100,
        focal: '50% 24%',
      },
      {
        id: '05',
        src: '/media/gallery-05.webp',
        alt: 'Алмат — спокойный портрет без бороды',
        aspect: 'portrait',
        width: 1400,
        height: 2100,
        focal: '50% 22%',
      },
      {
        id: '06',
        src: '/media/gallery-06.webp',
        alt: 'Алмат — напряжённый драматический взгляд',
        aspect: 'portrait',
        width: 1400,
        height: 2100,
        focal: '50% 22%',
      },
      {
        id: '07',
        src: '/media/gallery-07.webp',
        alt: 'Алмат — живая эмоция и смех',
        aspect: 'portrait',
        width: 1400,
        height: 2100,
        focal: '50% 22%',
      },
      {
        id: '08',
        src: '/media/gallery-08.webp',
        alt: 'Алмат — задумчивый взгляд в сторону',
        aspect: 'portrait',
        width: 1400,
        height: 2100,
        focal: '50% 22%',
      },
      {
        id: '09',
        src: '/media/gallery-09.webp',
        alt: 'Алмат — фронтальный портрет в полный рост',
        aspect: 'tall',
        width: 1500,
        height: 2667,
        focal: '50% 16%',
      },
      {
        id: '10',
        src: '/media/gallery-10.webp',
        alt: 'Алмат — выразительный взгляд в три четверти',
        aspect: 'portrait',
        width: 1400,
        height: 2100,
        focal: '50% 22%',
      },
    ] as GalleryPhoto[],
  },
  contact: {
    title: "LET'S CREATE SOMETHING.",
    subtitle: 'OPEN FOR CASTINGS & COLLABORATIONS.',
    ctaLabel: 'GET IN TOUCH',
    primaryHref: 'https://wa.me/77057019799',
    socials: [
      {
        id: 'instagram',
        label: 'Instagram',
        handle: '@smiling_almat',
        href: 'https://www.instagram.com/smiling_almat/',
      },
      {
        id: 'telegram',
        label: 'Telegram',
        handle: '@s_almat',
        href: 'https://t.me/s_almat',
      },
      {
        id: 'whatsapp',
        label: 'WhatsApp',
        handle: '+7 705 701 97 99',
        href: 'https://wa.me/77057019799',
      },
    ] as SocialLink[],
  },
  nav: [
    { label: 'About', href: '#about' },
    { label: 'Showreel', href: '#showreel' },
    { label: 'Gallery', href: '#gallery' },
    { label: 'Contact', href: '#contact' },
  ],
} as const;
