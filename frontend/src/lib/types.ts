export type Lang = 'en' | 'ar'

export type City = {
  id: number | null
  name_en: string
  name_ar: string
  country_en: string
  country_ar: string
  latitude: number | string
  longitude: number | string
  timezone: string | null
  method_id: number
  display_name?: string
}

export type PrayerData = {
  timings: Record<string, string>
  date: {
    readable: string
    hijri: {
      day: string
      year: string
      weekday: { en: string; ar: string }
      month: { en: string; ar: string }
    }
    gregorian: {
      weekday: { en: string }
      month: { en: string }
      day: string
      year: string
    }
  }
  meta: {
    timezone: string
    method: { id: number; name: string }
    school: string
  }
}

export type SurahSummary = {
  number: number
  name: string
  englishName: string
  englishNameTranslation: string
  numberOfAyahs: number
  revelationType: string
}

export type SurahDetail = SurahSummary & {
  ayahs: Array<{
    number: number
    arabic: string
    english: string
    juz: number
    page: number
  }>
}

export type Collection = {
  id: string
  name_en: string
  name_ar: string
  author_en: string
  author_ar: string
  kind: string
  last_hadithnumber?: number | null
  sections?: Array<{
    /** 0 for an introduction; a few use a letter, such as "35b". */
    number: number | string
    title: string
    title_ar?: string
    first: number | string | null
    last: number | string | null
  }>
}

export type HadithItem = {
  number: number | string
  arabicNumber?: number
  english: string
  arabic: string
  grades?: Array<{ name?: string; grade?: string } | string>
  reference?: { book: number; hadith: number } | null
}

export type HadithDetail = {
  collection: string
  number: number | string
  arabic: string
  english: string
  previous?: number | string | null
  next?: number | string | null
}

export type AdhkarCategory = {
  id: number
  title_ar: string
  title_en: string
  items: Array<{
    id: number
    arabic: string
    english: string
    count: number
  }>
}

export type DivineName = {
  number: number
  arabic: string
  transliteration: string
  meaning: string
}

export type QuranMatch = {
  surah: number
  ayah: number
  name_en: string
  name_ar: string
  text: string
}

export type Tafsir = {
  surah: number
  ayah: number
  jalalayn: string
  muyassar: string
}

export type QiblaData = {
  latitude: number
  longitude: number
  direction: number
}

export type QuizQuestion = {
  number: number
  arabic: string
  transliteration: string
  answer: string
  options: string[]
}

export type Bookmark = {
  id: string
  title: string
  path: string
}

export type DailyContent = {
  date: string
  ayah: {
    reference: string
    surah: number | null
    ayah: number | null
    arabic: string
    english: string
    name_ar: string
  }
  hadith: {
    collection: string
    number: number
    arabic: string
    english: string
  }
  name?: DivineName
}

export type ProgressState = {
  xp: number
  read: string[]
  lastPath: string
}
