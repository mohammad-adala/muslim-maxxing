import { useMemo, useState } from 'react'
import { Pause, Play, Radio, SkipBack, SkipForward } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useRadio } from '../context/RadioContext'
import { t } from '../lib/i18n'
import { stationCategory, type RadioCategory } from '../lib/radios'

const CATEGORIES: RadioCategory[] = ['all', 'quran', 'tafsir', 'sunnah', 'adhkar', 'translation', 'seasonal']

export function RadioPlayer({ compact = false }: { compact?: boolean }) {
  const { lang } = useApp()
  const { stations, current, playing, volume, error, play, toggle, setVolume, step } = useRadio()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<RadioCategory>('all')

  const filtered = useMemo(() => {
    return stations.filter((station) => {
      const matchesQuery = station.name.includes(query.trim()) || station.url.includes(query.trim().toLowerCase())
      const matchesCategory = category === 'all' || stationCategory(station) === category
      return matchesQuery && matchesCategory
    })
  }, [stations, query, category])

  return (
    <section className={`radio-cabinet rounded-[28px] ${compact ? 'p-3' : 'p-4 md:p-5'}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className={`grid shrink-0 place-items-center rounded-full border border-gold/50 bg-black/40 text-gold ${compact ? 'h-10 w-10' : 'h-12 w-12'}`}>
            <Radio size={compact ? 18 : 22} />
          </div>
          <div className="min-w-0">
            <p className="text-xs tracking-[0.25em] text-gold uppercase">{t(lang, 'radio')}</p>
            <p className={`arabic truncate text-cream ${compact ? 'text-base' : 'text-lg'}`}>{current?.name || t(lang, 'stations')}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" aria-label="Previous station" onClick={() => step(-1)} className="rounded-full border border-gold/40 p-2 text-gold">
            <SkipBack size={16} />
          </button>
          <button type="button" aria-label={playing ? 'Pause radio' : 'Play radio'} onClick={toggle} className={`rounded-full bg-gold text-ink ${compact ? 'p-2.5' : 'p-3'}`}>
            {playing ? <Pause size={18} /> : <Play size={18} />}
          </button>
          <button type="button" aria-label="Next station" onClick={() => step(1)} className="rounded-full border border-gold/40 p-2 text-gold">
            <SkipForward size={16} />
          </button>
        </div>
      </div>

      {!compact && (
        <label className="mt-4 block text-xs text-muted">
          {t(lang, 'volume')}
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="mt-1 w-full accent-gold"
          />
        </label>
      )}

      {error && <p className="mt-2 text-sm text-red-300">{t(lang, 'radioError')}</p>}

      {!compact && (
        <div className="mt-4 space-y-3">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(lang, 'searchStations')}
            className="w-full rounded-xl border border-gold/30 bg-black/30 px-3 py-2 outline-none"
          />
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                className={`rounded-full px-3 py-1 text-sm ${category === item ? 'bg-gold text-ink' : 'border border-gold/30 text-gold-soft'}`}
              >
                {t(lang, item === 'all' ? 'allStations' : item)}
              </button>
            ))}
          </div>
          <div className="max-h-[28rem] space-y-1 overflow-auto">
            {filtered.map((station) => (
              <button
                key={station.id}
                type="button"
                onClick={() => play(station)}
                className={`block w-full rounded-xl px-3 py-2 text-start ${
                  current?.id === station.id ? 'bg-gold/15 text-gold' : 'hover:bg-white/5'
                }`}
              >
                <span className="arabic">{station.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
