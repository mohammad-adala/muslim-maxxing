import { useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { PrayerClock } from '../components/PrayerClock'
import { useApp } from '../context/AppContext'
import { api } from '../lib/api'
import { t } from '../lib/i18n'
import type { City, PrayerData, QiblaData } from '../lib/types'

const LABELS = [
  { key: 'Fajr', label: 'fajr' as const },
  { key: 'Sunrise', label: 'sunrise' as const },
  { key: 'Dhuhr', label: 'dhuhr' as const },
  { key: 'Asr', label: 'asr' as const },
  { key: 'Maghrib', label: 'maghrib' as const },
  { key: 'Isha', label: 'isha' as const },
] as const

function cleanTime(value: string) {
  return value.replace(/\s*\(.*\)$/, '')
}

export function Prayer() {
  const { lang, city, setCity, method, setMethod, school, setSchool } = useApp()
  const [query, setQuery] = useState('')
  const [cities, setCities] = useState<City[]>([])
  const [methods, setMethods] = useState<Record<string, { id: number; name: string }>>({})
  const [prayer, setPrayer] = useState<PrayerData | null>(null)
  const [calendar, setCalendar] = useState<PrayerData[]>([])
  const [qibla, setQibla] = useState<QiblaData | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.cities().then(setCities).catch((e: Error) => setError(e.message))
    api.methods().then(setMethods).catch(() => undefined)
  }, [])

  useEffect(() => {
    const handle = window.setTimeout(() => {
      api.cities(query).then(setCities).catch((e: Error) => setError(e.message))
    }, 250)
    return () => window.clearTimeout(handle)
  }, [query])

  useEffect(() => {
    if (!city) return
    setLoading(true)
    const params = new URLSearchParams({
      lat: String(city.latitude),
      lng: String(city.longitude),
      method,
      school,
    })
    Promise.all([api.prayer(params), api.calendar(params), api.qibla(city.latitude, city.longitude)])
      .then(([today, month, direction]) => {
        setPrayer(today)
        setCalendar(month)
        setQibla(direction)
        setError('')
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [city, method, school])

  const methodOptions = useMemo(
    () => Object.values(methods).filter((item) => item.id !== 99),
    [methods],
  )

  return (
    <div className="min-w-0 space-y-5">
      <PrayerClock prayer={prayer} />
      <div className="grid min-w-0 gap-5 lg:grid-cols-[320px_1fr]">
        <aside className="arch-frame min-w-0 space-y-4 rounded-[28px] p-4 md:p-5">
          <h1 className="display text-2xl md:text-3xl">{t(lang, 'chooseCity')}</h1>
          <label className="flex items-center gap-2 rounded-2xl border border-line bg-ink px-3 py-2">
            <Search size={16} className="shrink-0 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(lang, 'searchCity')}
              className="w-full min-w-0 bg-transparent outline-none"
            />
          </label>
          <div className="max-h-44 space-y-1 overflow-auto md:max-h-80">
            {cities.map((item, index) => (
              <button
                key={`${item.name_en}-${item.country_en}-${index}`}
                type="button"
                onClick={() => setCity(item)}
                className={`block w-full rounded-xl px-3 py-2 text-start text-sm ${
                  city?.name_en === item.name_en && city.country_en === item.country_en
                    ? 'bg-panel-2 text-gold'
                    : 'hover:bg-panel-2'
                }`}
              >
                <span className="block">{lang === 'ar' ? item.name_ar : item.name_en}</span>
                <span className="text-xs text-muted">{lang === 'ar' ? item.country_ar : item.country_en}</span>
              </button>
            ))}
          </div>
          <label className="block text-sm text-muted">
            {t(lang, 'method')}
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="mt-1 w-full min-w-0 rounded-xl border border-line bg-ink px-3 py-2 text-cream"
            >
              {methodOptions.map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm text-muted">
            {t(lang, 'school')}
            <select
              value={school}
              onChange={(e) => setSchool(e.target.value)}
              className="mt-1 w-full min-w-0 rounded-xl border border-line bg-ink px-3 py-2 text-cream"
            >
              <option value="0">{t(lang, 'shafi')}</option>
              <option value="1">{t(lang, 'hanafi')}</option>
            </select>
          </label>
        </aside>

        <section className="min-w-0 space-y-4">
          {!city && <p className="arch-frame rounded-[28px] p-6 text-muted">{t(lang, 'noCity')}</p>}
          {loading && <p className="text-muted">{t(lang, 'loading')}</p>}
          {error && <p className="text-red-300">{error}</p>}
          {qibla && city && (
            <div className="arch-frame rounded-[28px] p-4 md:p-6">
              <h3 className="display text-2xl">{t(lang, 'qibla')}</h3>
              <div className="mt-4 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6">
                <div className="relative h-24 w-24 shrink-0 rounded-full border border-line bg-panel-2 md:h-28 md:w-28">
                  <div
                    className="absolute left-1/2 top-1/2 h-10 w-1 origin-bottom rounded-full bg-gold md:h-12"
                    style={{ transform: `translate(-50%, -100%) rotate(${qibla.direction}deg)` }}
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-3xl text-gold-soft">{qibla.direction.toFixed(1)}°</p>
                  <p className="mt-1 text-sm text-muted">{t(lang, 'qiblaHint')}</p>
                </div>
              </div>
            </div>
          )}
          {calendar.length > 0 && (
            <div className="arch-frame min-w-0 rounded-[28px] p-4">
              <h3 className="mb-3 display text-2xl">{t(lang, 'month')}</h3>
              <div className="space-y-3 md:hidden">
                {calendar.map((day) => (
                  <article key={day.date.readable} className="rounded-2xl border border-line/70 bg-black/20 p-3">
                    <p className="text-sm text-gold-soft">
                      {t(lang, 'day')} {day.date.gregorian.day}
                    </p>
                    <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                      {LABELS.map((item) => (
                        <div key={item.key} className="flex items-center justify-between gap-2 rounded-xl bg-white/5 px-2 py-1.5">
                          <span className="text-muted">{t(lang, item.label)}</span>
                          <span className="led text-base">{cleanTime(day.timings[item.key])}</span>
                        </div>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[640px] text-sm">
                  <thead className="text-muted">
                    <tr>
                      <th className="p-2 text-start">{t(lang, 'day')}</th>
                      {LABELS.map((item) => (
                        <th key={item.key} className="p-2 text-start">{t(lang, item.label)}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {calendar.map((day) => (
                      <tr key={day.date.readable} className="border-t border-line">
                        <td className="p-2">{day.date.gregorian.day}</td>
                        {LABELS.map((item) => (
                          <td key={item.key} className="p-2">{cleanTime(day.timings[item.key])}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
