import type {
  AdhkarCategory,
  City,
  Collection,
  DailyContent,
  DivineName,
  HadithDetail,
  HadithItem,
  PrayerData,
  QiblaData,
  QuranMatch,
  QuizQuestion,
  SurahDetail,
  SurahSummary,
  Tafsir,
} from './types'

async function request<T>(path: string): Promise<T> {
  const response = await fetch(path)
  const payload = await response.json()
  if (!response.ok || payload.ok === false) {
    throw new Error(payload.error || 'Request failed')
  }
  return payload.data as T
}

export const api = {
  cities: (q = '') => request<City[]>(`/api/cities${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  methods: () => request<Record<string, { id: number; name: string }>>('/api/prayer/methods'),
  prayer: (params: URLSearchParams) => request<PrayerData>(`/api/prayer?${params.toString()}`),
  calendar: (params: URLSearchParams) => request<PrayerData[]>(`/api/prayer/calendar?${params.toString()}`),
  surahs: () => request<SurahSummary[]>('/api/quran/surahs'),
  surah: (n: number) => request<SurahDetail>(`/api/quran/surah/${n}`),
  collections: () => request<Collection[]>('/api/hadith/collections'),
  collection: (id: string) => request<Collection>(`/api/hadith/${id}`),
  section: (id: string, section: string) =>
    request<{ collection: string; section: number | string; title: string; hadiths: HadithItem[] }>(
      `/api/hadith/${id}/sections/${section}`,
    ),
  hadith: (id: string, n: string) =>
    request<HadithDetail>(`/api/hadith/${id}/${n}`),
  search: (q: string, collection: string) =>
    request<HadithItem[]>(
      `/api/hadith/search?q=${encodeURIComponent(q)}&collection=${encodeURIComponent(collection)}`,
    ),
  adhkar: () => request<AdhkarCategory[]>('/api/adhkar'),
  adhkarCategory: (id: number) => request<AdhkarCategory>(`/api/adhkar/${id}`),
  daily: () => request<DailyContent>('/api/daily'),
  quranSearch: (q: string) => request<QuranMatch[]>(`/api/quran/search?q=${encodeURIComponent(q)}`),
  tafsir: (surah: number, ayah: number) => request<Tafsir>(`/api/quran/tafsir/${surah}/${ayah}`),
  names: () => request<DivineName[]>('/api/names'),
  qibla: (lat: string | number, lng: string | number) =>
    request<QiblaData>(`/api/qibla?lat=${encodeURIComponent(String(lat))}&lng=${encodeURIComponent(String(lng))}`),
  quiz: () => request<QuizQuestion[]>('/api/quiz'),
}
