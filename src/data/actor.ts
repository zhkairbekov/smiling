/**
 * Centralized Casting & Actor Profile Data — ALMAT
 *
 * Edit values below to automatically populate sections on the website.
 * Any empty string, undefined value, or empty array is automatically hidden
 * from the published interface (no "N/A", "Unknown", or placeholders).
 */

export type WorkFormat =
  | 'Film'
  | 'TV Series'
  | 'Short Film'
  | 'Theatre'
  | 'Commercial'
  | 'Music Video'
  | 'Other'
  | 'Кино'
  | 'Сериал'
  | 'Короткий метр'
  | 'Театр'
  | 'Реклама'
  | 'Клип'
  | 'Другое';

export const WORK_FORMAT_LABELS: Record<WorkFormat, string> = {
  Film: 'Кино',
  'TV Series': 'Сериал',
  'Short Film': 'Короткий метр',
  Theatre: 'Театр',
  Commercial: 'Реклама',
  'Music Video': 'Клип',
  Other: 'Другое',
  Кино: 'Кино',
  Сериал: 'Сериал',
  'Короткий метр': 'Короткий метр',
  Театр: 'Театр',
  Реклама: 'Реклама',
  Клип: 'Клип',
  Другое: 'Другое',
};

export interface PhysicalCharacteristics {
  /** Height in cm, e.g. 182 */
  heightCm?: number;
  /** Weight in kg, e.g. 74 */
  weightKg?: number;
  /** Clothing size, e.g. "M / 48" */
  clothingSize?: string;
  /** Shoe size (EU), e.g. "42" */
  shoeSize?: string;
  /** Eye color, e.g. "Dark Brown" */
  eyeColor?: string;
  /** Hair color, e.g. "Black" */
  hairColor?: string;
}

export interface LanguageItem {
  language: string;
  /** e.g. "Native", "Fluent", "Conversational" */
  proficiency?: string;
}

export interface LanguagesAndAccents {
  languages?: LanguageItem[];
  /** e.g. ["Central Asian", "Russian", "General American"] */
  accents?: string[];
}

export interface SkillsAndAbilities {
  vocals?: string[];
  dance?: string[];
  sports?: string[];
  stunts?: string[];
  /** e.g. ["Category B (Manual & Automatic)"] */
  driving?: string[];
  other?: string[];
}

export interface ActorWork {
  id: string;
  year: string | number;
  title: string;
  role: string;
  format: WorkFormat;
  director?: string;
  description?: string;
  /** Path to real project poster (e.g. "/works/koba-poster.jpg" or "/media/bi-group.jpg") */
  poster?: string;
  /** Path to real behind-the-scenes or still photo */
  still?: string;
  /** Local video file in /public/works/ (e.g. "/works/koba-2.mp4") — opens in custom modal player */
  video?: string;
  /** External video URL (opens in new tab) OR local path in /public/works/ (opens in modal player) */
  trailerUrl?: string;
  projectUrl?: string;
}

export interface EducationEntry {
  id: string;
  institution?: string;
  actingSchool?: string;
  course?: string;
  specialization?: string;
  year?: string;
}

export interface AdditionalTrainingEntry {
  id: string;
  title: string;
  institution?: string;
  year?: string;
}

export interface EducationAndTraining {
  entries?: EducationEntry[];
  additionalTraining?: AdditionalTrainingEntry[];
}

export interface ActorContacts {
  phone?: string;
  phoneHref?: string;
  email?: string;
  whatsapp?: {
    label: string;
    handle: string;
    href: string;
  };
  instagram?: {
    label: string;
    handle: string;
    href: string;
  };
  telegram?: {
    label: string;
    handle: string;
    href: string;
  };
}

export interface AboutVideoItem {
  id: string;
  title: string;
  subtitle?: string;
  /** Local video file in /public/media/video/ */
  src: string;
  poster?: string;
  duration?: string;
}

export interface ActorProfileData {
  physical: PhysicalCharacteristics;
  languages: LanguagesAndAccents;
  skills: SkillsAndAbilities;
  aboutVideos?: AboutVideoItem[];
  works: ActorWork[];
  education: EducationAndTraining;
  contacts: ActorContacts;
}

/**
 * REAL VERIFIED DATA ONLY.
 * Leave unknown fields empty until confirmed by Almat.
 */
export const ACTOR_DATA: ActorProfileData = {
  physical: {
    heightCm: 180,
    weightKg: 72,
    clothingSize: 'M / L',
    shoeSize: '42 EU',
    eyeColor: 'Тёмно-карие',
    hairColor: 'Чёрные',
  },

  languages: {
    languages: [
      { language: 'Русский', proficiency: 'Родной' },
      { language: 'Английский', proficiency: 'А2' },
    ],
    accents: [],
  },

  skills: {
    vocals: [],
    dance: ['Казахские народные, русские народные, современка'],
    sports: ['Кикбоксинг, бокс'],
    stunts: [],
    driving: ['Вождение авто'],
    other: ['Стрельба из пистолета, автомата АКМ'],
  },

  aboutVideos: [
    {
      id: 'about-video-1',
      title: 'Видеовизитка 01',
      subtitle: 'Алмат Смаилов · 01:18',
      src: '/media/video/almat-1.mp4',
      poster: '/media/about-video-1.webp',
      duration: '01:18',
    },
    {
      id: 'about-video-2',
      title: 'Видеовизитка 02',
      subtitle: 'Алмат Смаилов · 01:16',
      src: '/media/video/almat-2.mp4',
      poster: '/media/about-video-2.webp',
      duration: '01:16',
    },
  ],

  works: [
    {
      id: 'work-1',
      year: 2026,
      title: 'Коба 2 сезон',
      role: 'Рабочий',
      format: 'Сериал',
      director: '',
      description: 'Я отыгрывал рабочего и т.д.',
      poster: '',
      trailerUrl: '/works/koba-2.mp4',
    },
    {
      id: 'work-2',
      year: 2026,
      title: 'BI Group',
      role: 'Папа',
      format: 'Реклама',
      director: '',
      description: 'Я отыгрывал отца и т.д.',
      poster: '/media/bi-group.jpg',
      trailerUrl: 'https://www.instagram.com/reel/DfOoDFjNx56/?bqrl=MWpuOGRyZTRtcG8wMg==',
    },
  ],

  education: {
    entries: [
      {
        id: 'edu-1',
        institution: 'Омский юридический колледж',
        actingSchool: 'Юриспруденция',
        course: '',
        specialization: '',
        year: '2023',
      },
    ],
    // additionalTraining: [
    //   {
    //     id: 'train-1',
    //     title: 'Meisner Technique Intensive',
    //     institution: 'Workshop / Coach',
    //     year: '2025',
    //   },
    // ],
  },

  contacts: {
    phone: '+7 705 701 97 99',
    phoneHref: 'tel:+77057019799',
    email: '',
    whatsapp: {
      label: 'WhatsApp',
      handle: '+7 705 701 97 99',
      href: 'https://wa.me/77057019799',
    },
    instagram: {
      label: 'Instagram',
      handle: '@smiling_almat',
      href: 'https://www.instagram.com/smiling_almat/',
    },
    telegram: {
      label: 'Telegram',
      handle: '@s_almat',
      href: 'https://t.me/s_almat/',
    },
  },
};

/* ---------- Filtering & Visibility Helpers ---------- */

const hasText = (val?: string | number | null): boolean => {
  if (val === undefined || val === null) return false;
  return String(val).trim().length > 0;
};

const cleanList = (items?: string[]): string[] =>
  (items ?? []).map((s) => s.trim()).filter(Boolean);

export interface ProfileRow {
  label: string;
  value: string;
}

export function getPhysicalRows(p: PhysicalCharacteristics): ProfileRow[] {
  const rows: ProfileRow[] = [];
  if (typeof p.heightCm === 'number' && p.heightCm > 0) {
    rows.push({ label: 'Рост', value: `${p.heightCm} см` });
  }
  if (typeof p.weightKg === 'number' && p.weightKg > 0) {
    rows.push({ label: 'Вес', value: `${p.weightKg} кг` });
  }
  if (hasText(p.clothingSize)) {
    rows.push({ label: 'Одежда', value: p.clothingSize!.trim() });
  }
  if (hasText(p.shoeSize)) {
    rows.push({ label: 'Обувь', value: p.shoeSize!.trim() });
  }
  if (hasText(p.eyeColor)) {
    rows.push({ label: 'Глаза', value: p.eyeColor!.trim() });
  }
  if (hasText(p.hairColor)) {
    rows.push({ label: 'Волосы', value: p.hairColor!.trim() });
  }
  return rows;
}

export function getLanguageRows(l: LanguagesAndAccents): ProfileRow[] {
  const rows: ProfileRow[] = [];
  const validLangs = (l.languages ?? []).filter((item) => hasText(item.language));
  validLangs.forEach((item) => {
    rows.push({
      label: item.language.trim(),
      value: hasText(item.proficiency) ? item.proficiency!.trim() : '',
    });
  });

  const validAccents = cleanList(l.accents);
  if (validAccents.length > 0) {
    rows.push({
      label: 'Акценты',
      value: validAccents.join(', '),
    });
  }
  return rows;
}

export function getSkillRows(s: SkillsAndAbilities): ProfileRow[] {
  const rows: ProfileRow[] = [];
  const pairs: Array<[string, string[] | undefined]> = [
    ['Вокал', s.vocals],
    ['Танцы', s.dance],
    ['Спорт', s.sports],
    ['Трюки', s.stunts],
    ['Вождение', s.driving],
    ['Дополнительно', s.other],
  ];
  for (const [label, list] of pairs) {
    const cleaned = cleanList(list);
    if (cleaned.length > 0) {
      rows.push({ label, value: cleaned.join(', ') });
    }
  }
  return rows;
}

export function getVisibleWorks(works: ActorWork[]): ActorWork[] {
  return works.filter(
    (w) => hasText(w.title) && hasText(w.year) && hasText(w.role)
  );
}

const isExternalUrl = (value: string): boolean =>
  /^https?:\/\//i.test(value.trim());

/** Normalizes paths like "/public/works/video.mp4" or "works/video.mp4" to "/works/video.mp4" */
export function normalizePublicPath(raw?: string): string | undefined {
  if (!hasText(raw)) return undefined;
  const trimmed = raw!.trim();
  if (isExternalUrl(trimmed)) return trimmed;
  const withoutPublic = trimmed.replace(/^\/?public(?=\/)/i, '');
  const withSlash = withoutPublic.startsWith('/') ? withoutPublic : `/${withoutPublic}`;
  return encodeURI(withSlash);
}

export function resolveWorkVideo(work: ActorWork): {
  localVideoSrc?: string;
  externalVideoUrl?: string;
} {
  const videoField = work.video?.trim();
  const trailerField = work.trailerUrl?.trim();

  if (videoField) {
    if (isExternalUrl(videoField)) {
      return { externalVideoUrl: videoField };
    }
    return {
      localVideoSrc: normalizePublicPath(videoField),
      externalVideoUrl:
        trailerField && isExternalUrl(trailerField) ? trailerField : undefined,
    };
  }

  if (trailerField) {
    if (isExternalUrl(trailerField)) {
      return { externalVideoUrl: trailerField };
    }
    return { localVideoSrc: normalizePublicPath(trailerField) };
  }

  return {};
}

export function getVisibleEducation(edu: EducationAndTraining) {
  const entries = (edu.entries ?? []).filter(
    (e) =>
      hasText(e.institution) ||
      hasText(e.actingSchool) ||
      hasText(e.course) ||
      hasText(e.specialization)
  );
  const additionalTraining = (edu.additionalTraining ?? []).filter((t) =>
    hasText(t.title)
  );
  return {
    entries,
    additionalTraining,
    hasAny: entries.length > 0 || additionalTraining.length > 0,
  };
}

export function hasAnyProfileData(data: ActorProfileData): boolean {
  return (
    getPhysicalRows(data.physical).length > 0 ||
    getLanguageRows(data.languages).length > 0 ||
    getSkillRows(data.skills).length > 0 ||
    getVisibleEducation(data.education).hasAny
  );
}

export function hasAnyWorksData(data: ActorProfileData): boolean {
  return getVisibleWorks(data.works).length > 0;
}

/**
 * Preview-only dataset activated strictly via `?preview=1` URL parameter
 * so the full layout of Profile, Education, and Selected Works can be inspected
 * visually without publishing unverified data on the main site.
 */
export const PREVIEW_ACTOR_DATA: ActorProfileData = {
  physical: {
    heightCm: 180,
    weightKg: 72,
    clothingSize: 'M / 48',
    shoeSize: '42',
    eyeColor: 'Тёмно-карие',
    hairColor: 'Чёрные',
  },
  languages: {
    languages: [
      { language: 'Казахский', proficiency: 'Родной' },
      { language: 'Русский', proficiency: 'Свободно' },
      { language: 'Английский', proficiency: 'Разговорный' },
    ],
    accents: ['Центральноазиатский', 'Восточноевропейский'],
  },
  skills: {
    vocals: ['Баритон'],
    dance: ['Контемпорари'],
    sports: ['Бокс', 'Бег'],
    stunts: ['Сценический бой'],
    driving: ['Категория B'],
    other: ['Импровизация'],
  },
  aboutVideos: ACTOR_DATA.aboutVideos,
  works: [
    {
      id: 'preview-1',
      year: 2025,
      title: 'ПРИМЕР КОРОТКОМЕТРАЖНОГО ФИЛЬМА',
      role: 'Главная роль (Превью)',
      format: 'Short Film',
      director: 'Имя режиссёра',
      description:
        'Пример отображения расширенного описания проекта. Замените на реальные проекты в src/data/actor.ts.',
    },
    {
      id: 'preview-2',
      year: 2024,
      title: 'ПРИМЕР ТЕАТРАЛЬНОЙ ПОСТАНОВКИ',
      role: 'Роль второго плана (Превью)',
      format: 'Theatre',
      director: 'Режиссёр постановки',
    },
  ],
  education: {
    entries: [
      {
        id: 'preview-edu-1',
        institution: 'Актёрская студия (Превью)',
        course: 'Актёрское мастерство в кино и импровизация',
        specialization: 'Киноактёр',
        year: '2024',
      },
    ],
    additionalTraining: [
      {
        id: 'preview-train-1',
        title: 'Интенсив по работе на камеру и пробам (Превью)',
        year: '2025',
      },
    ],
  },
  contacts: ACTOR_DATA.contacts,
};
