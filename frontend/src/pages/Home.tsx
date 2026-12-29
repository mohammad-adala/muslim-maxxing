import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { Bookshelf } from '../components/Bookshelf'
import { PrayerClock } from '../components/PrayerClock'
import { useApp } from '../context/AppContext'
import { api } from '../lib/api'
import { t } from '../lib/i18n'
import type { Collection, DailyContent, PrayerData, SurahSummary } from '../lib/types'

gsap.registerPlugin(useGSAP)

export function Home() {
  const root = useRef<HTMLDivElement>(null)
  const { lang, city, method, school } = useApp()
  const [daily, setDaily] = useState<DailyContent | null>(null)
  const [prayer, setPrayer] = useState<PrayerData | null>(null)
  const [surahs, setSurahs] = useState<SurahSummary[]>([])
  const [collections, setCollections] = useState<Collection[]>([])
  const [error, setError] = useState('')

  useGSAP(
    () => {
      gsap.fromTo(
        '.hall-piece',
        { y: 18 },
        { y: 0, stagger: 0.08, duration: 0.5, ease: 'power2.out', clearProps: 'transform' },
      )
    },
    { scope: root, dependencies: [daily, prayer, surahs.length] },
  )

  useEffect(() => {
    api.daily().then(setDaily).catch((e: Error) => setError(e.message))
    api.surahs().then(setSurahs).catch((e: Error) => setError(e.message))
    api.collections().then(setCollections).catch((e: Error) => setError(e.message))
  }, [])

  useEffect(() => {
    if (!city) return
    const params = new URLSearchParams({
      lat: String(city.latitude),
      lng: String(city.longitude),
      method,
      school,
    })
    api.prayer(params).then(setPrayer).catch((e: Error) => setError(e.message))
  }, [city, method, school])

  return (
    <div ref={root} className="space-y-6">
      <p className="text-center text-sm tracking-[0.35em] text-gold uppercase">{t(lang, 'hall')}</p>
      <div className="hall-stage">
        <div className="hall-piece hall-quran">
          <Bookshelf
            compact
            title={t(lang, 'quranShelf')}
            kind="quran"
            items={surahs.slice(0, 24).map((surah) => ({
              to: `/quran/${surah.number}`,
              title: lang === 'ar' ? surah.name.replace('سُورَةُ ', '') : surah.englishName,
              subtitle: lang === 'ar' ? surah.englishName : surah.name,
              number: surah.number,
            }))}
          />
          <Link to="/library" className="mt-3 block text-center text-sm text-gold">{t(lang, 'quran')}</Link>
        </div>
        <div className="hall-piece hall-clock">
          <PrayerClock prayer={prayer} />
        </div>
        <div className="hall-piece hall-library">
          <Bookshelf
            compact
            title={t(lang, 'libraryShelf')}
            kind="library"
            items={collections.map((collection) => ({
              to: `/hadith/${collection.id}`,
              title: lang === 'ar' ? collection.name_ar : collection.name_en,
              subtitle: lang === 'ar' ? collection.name_en : collection.name_ar,
            }))}
          />
        </div>
      </div>

      {error && <p className="text-sm text-red-300">{error}</p>}

      {daily && (
        <div className="grid gap-4 lg:grid-cols-3">
          <section className="hall-piece parchment rounded-[24px] p-5">
            <p className="text-sm opacity-70">{t(lang, 'dailyAyah')}</p>
            <p className="arabic mt-3 text-2xl">{daily.ayah.arabic}</p>
            <p className="mt-3 leading-7">{daily.ayah.english}</p>
          </section>
          <section className="hall-piece parchment rounded-[24px] p-5">
            <p className="text-sm opacity-70">{t(lang, 'dailyHadith')}</p>
            <p className="arabic mt-3 text-2xl">{daily.hadith.arabic}</p>
            <p className="mt-3 leading-7">{daily.hadith.english}</p>
          </section>
          {daily.name && (
            <section className="hall-piece parchment rounded-[24px] p-5">
              <p className="text-sm opacity-70">{t(lang, 'dailyName')}</p>
              <p className="arabic mt-3 text-4xl">{daily.name.arabic}</p>
              <p className="mt-2">{daily.name.transliteration}</p>
              <p>{daily.name.meaning}</p>
            </section>
          )}
        </div>
      )}
    </div>
  )
}
