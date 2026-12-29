export type Reciter = {
  id: string
  bitrate: number
  en: string
  ar: string
}

// Ayah-by-ayah audio streamed from the AlQuran Cloud CDN (https://alquran.cloud/cdn).
export const reciters: Reciter[] = [
  { id: 'ar.mahermuaiqly', bitrate: 128, en: 'Maher Al-Muaiqly', ar: 'ماهر المعيقلي' },
  { id: 'ar.alafasy', bitrate: 128, en: 'Mishary Alafasy', ar: 'مشاري العفاسي' },
  { id: 'ar.abdulbasitmurattal', bitrate: 192, en: 'Abdul Basit Abdus-Samad', ar: 'عبد الباسط عبد الصمد' },
  { id: 'ar.husary', bitrate: 128, en: 'Mahmoud Khalil Al-Husary', ar: 'محمود خليل الحصري' },
  { id: 'ar.husarymujawwad', bitrate: 128, en: 'Al-Husary (Mujawwad)', ar: 'الحصري (مجوّد)' },
  { id: 'ar.minshawi', bitrate: 128, en: 'Mohamed Siddiq Al-Minshawi', ar: 'محمد صديق المنشاوي' },
  { id: 'ar.abdurrahmaansudais', bitrate: 192, en: 'Abdurrahman As-Sudais', ar: 'عبد الرحمن السديس' },
  { id: 'ar.hudhaify', bitrate: 128, en: 'Ali Al-Hudhaify', ar: 'علي الحذيفي' },
  { id: 'ar.muhammadayyoub', bitrate: 128, en: 'Muhammad Ayyoub', ar: 'محمد أيوب' },
  { id: 'ar.shaatree', bitrate: 128, en: 'Abu Bakr Ash-Shatri', ar: 'أبو بكر الشاطري' },
  { id: 'ar.ahmedajamy', bitrate: 128, en: 'Ahmed Al-Ajmy', ar: 'أحمد العجمي' },
  { id: 'ar.hanirifai', bitrate: 192, en: 'Hani Ar-Rifai', ar: 'هاني الرفاعي' },
  { id: 'ar.abdullahbasfar', bitrate: 192, en: 'Abdullah Basfar', ar: 'عبد الله بصفر' },
  { id: 'ar.muhammadjibreel', bitrate: 128, en: 'Muhammad Jibreel', ar: 'محمد جبريل' },
]

/** `ayah` is counted across the whole Quran, from 1 to 6236. */
export function ayahAudioUrl(reciter: Reciter, ayah: number) {
  return `https://cdn.islamic.network/quran/audio/${reciter.bitrate}/${reciter.id}/${ayah}.mp3`
}
