import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { t } from '../lib/i18n'
import type { PrayerData } from '../lib/types'

const ROWS = [
  { key: 'Fajr', label: 'fajr' as const, ar: 'الفجر' },
  { key: 'Sunrise', label: 'sunrise' as const, ar: 'الشروق' },
  { key: 'Dhuhr', label: 'dhuhr' as const, ar: 'الظهر' },
  { key: 'Asr', label: 'asr' as const, ar: 'العصر' },
  { key: 'Maghrib', label: 'maghrib' as const, ar: 'المغرب' },
  { key: 'Isha', label: 'isha' as const, ar: 'العشاء' },
]

function cleanTime(value?: string) {
  return (value || '--:--').replace(/\s*\(.*\)$/, '')
}

function prayerStamp(time: string, dayOffset = 0) {
  const [hours, minutes] = cleanTime(time).split(':').map(Number)
  const stamp = new Date()
  stamp.setDate(stamp.getDate() + dayOffset)
  stamp.setHours(hours || 0, minutes || 0, 0, 0)
  return stamp
}

function nextPrayer(timings: Record<string, string> | undefined, now: Date) {
  if (!timings) return null
  for (const row of ROWS) {
    if (row.key === 'Sunrise') continue
    const stamp = prayerStamp(timings[row.key])
    if (stamp > now) return { key: row.key, stamp }
  }
  return { key: 'Fajr', stamp: prayerStamp(timings.Fajr, 1) }
}

function formatCountdown(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000))
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function PrayerClock({ prayer }: { prayer: PrayerData | null }) {
  const { lang, city } = useApp()
  const [now, setNow] = useState(() => new Date())
  const upcoming = nextPrayer(prayer?.timings, now)
  const upcomingRow = ROWS.find((row) => row.key === upcoming?.key)

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])

  const clock = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

  return (
    <section className="clock-face mx-auto w-full max-w-md min-w-0 rounded-[28px] px-3 py-4 text-center sm:px-4 sm:py-5 md:px-5 md:py-6">
      <p className="led text-4xl sm:text-5xl md:text-6xl">{clock}</p>
      <p className="mt-1 text-sm text-gold-soft">
        {city ? (lang === 'ar' ? city.name_ar : city.name_en) : t(lang, 'noCity')}
        {prayer ? ` · ${prayer.date.hijri.day} ${lang === 'ar' ? prayer.date.hijri.month.ar : prayer.date.hijri.month.en} ${prayer.date.hijri.year}` : ''}
      </p>

      <div className="mt-4 rounded-2xl border border-gold/25 bg-white/5 px-3 py-3">
        <p className="text-xs tracking-[0.2em] text-gold uppercase">{t(lang, 'untilNext')}</p>
        <p className="mt-1 text-sm text-cream">
          {upcomingRow
            ? lang === 'ar'
              ? upcomingRow.ar
              : upcomingRow.key
            : t(lang, 'nextPrayer')}
        </p>
        <p className="led mt-1 text-3xl">
          {upcoming ? formatCountdown(upcoming.stamp.getTime() - now.getTime()) : '--:--:--'}
        </p>
      </div>

      <div className="mt-4 space-y-1.5" dir="ltr">
        {ROWS.map((row) => (
          <div
            key={row.key}
            className={`grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-lg px-1 py-1 sm:gap-3 sm:px-2 ${
              upcoming?.key === row.key ? 'bg-white/5 ring-1 ring-gold/50' : ''
            }`}
          >
            <span className="text-left text-sm text-cream">{row.key === 'Sunrise' ? 'Shuruq' : row.key}</span>
            <span className="led text-xl sm:text-2xl md:text-3xl">{cleanTime(prayer?.timings[row.key])}</span>
            <span className="arabic text-right text-lg text-cream sm:text-xl">{row.ar}</span>
          </div>
        ))}
      </div>

      {!city && (
        <Link to="/prayer" className="mt-4 inline-block text-sm text-gold">
          {t(lang, 'chooseCity')}
        </Link>
      )}
    </section>
  )
}
