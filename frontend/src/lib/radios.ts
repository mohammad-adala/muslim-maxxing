import radioFile from '../data/radios.json'

export type RadioStation = {
  id: number
  name: string
  url: string
  recent_date: string | null
}

export type RadioCategory = 'all' | 'quran' | 'tafsir' | 'sunnah' | 'adhkar' | 'translation' | 'seasonal'

export const radioStations = (radioFile as { radios: RadioStation[] }).radios

export function stationCategory(station: RadioStation): Exclude<RadioCategory, 'all'> {
  const haystack = `${station.name} ${station.url}`.toLowerCase()
  if (haystack.includes('translation') || station.name.includes('ترجمة')) return 'translation'
  if (
    station.name.includes('تفسير') ||
    haystack.includes('tabri') ||
    haystack.includes('mokhtasr') ||
    haystack.includes('tafsir')
  ) {
    return 'tafsir'
  }
  if (
    station.name.includes('سيرة') ||
    station.name.includes('فتاو') ||
    station.name.includes('الفقه') ||
    station.name.includes('الصحابة') ||
    haystack.includes('siyra') ||
    haystack.includes('fiqh')
  ) {
    return 'sunnah'
  }
  if (station.name.includes('أذكار') || station.name.includes('الرقية') || haystack.includes('adkar')) {
    return 'adhkar'
  }
  if (
    station.name.includes('رمضان') ||
    station.name.includes('العيد') ||
    station.name.includes('عاشوراء') ||
    station.name.includes('شوال') ||
    station.name.includes('الحجة') ||
    haystack.includes('ramadan')
  ) {
    return 'seasonal'
  }
  return 'quran'
}
