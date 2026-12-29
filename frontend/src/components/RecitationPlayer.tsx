import { Pause, Play, Repeat1, SkipBack, SkipForward, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { useRecitation } from '../context/RecitationContext'
import { t } from '../lib/i18n'
import { reciters } from '../lib/reciters'

export function ReciterSelect({ className = '' }: { className?: string }) {
  const { lang } = useApp()
  const { reciter, setReciter } = useRecitation()

  return (
    <select
      aria-label={t(lang, 'reciter')}
      value={reciter.id}
      onChange={(e) => setReciter(e.target.value)}
      className={className}
    >
      {reciters.map((item) => (
        <option key={item.id} value={item.id} className="bg-[#10261b] text-cream">
          {lang === 'ar' ? item.ar : item.en}
        </option>
      ))}
    </select>
  )
}

export function RecitationPlayer() {
  const { lang } = useApp()
  const { surah, ayah, playing, repeat, error, toggle, step, close, setRepeat } = useRecitation()
  if (!surah) return null

  const small = 'rounded-full border border-gold/40 p-2 text-gold disabled:opacity-35'

  return (
    <section aria-label={t(lang, 'recitation')} className="radio-cabinet rounded-[28px] p-3">
      <div className="flex items-center justify-between gap-3">
        <Link
          to={`/quran/${surah.number}${ayah > 0 ? `#ayah-${ayah}` : ''}`}
          className="min-w-0 flex-1 truncate ps-2 text-gold-soft"
        >
          {lang === 'ar' ? surah.name : surah.englishName}
          {' · '}
          {ayah === 0 ? t(lang, 'basmala') : `${ayah} / ${surah.count}`}
        </Link>
        <button type="button" aria-label={t(lang, 'closePlayer')} onClick={close} className="shrink-0 p-1 text-muted hover:text-cream">
          <X size={18} />
        </button>
      </div>
      <div className="mt-2 flex items-center justify-between gap-3">
        <ReciterSelect className="min-w-0 flex-1 truncate rounded-full border border-gold/30 bg-black/30 px-3 py-1.5 text-sm text-cream" />
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            aria-label={t(lang, 'repeatAyah')}
            title={t(lang, 'repeatAyah')}
            aria-pressed={repeat}
            onClick={() => setRepeat(!repeat)}
            className={repeat ? 'rounded-full border border-gold bg-gold/30 p-2 text-cream' : small}
          >
            <Repeat1 size={16} />
          </button>
          <button type="button" aria-label={t(lang, 'previousAyah')} disabled={ayah <= 1} onClick={() => step(-1)} className={small}>
            <SkipBack size={16} className="rtl:-scale-x-100" />
          </button>
          <button
            type="button"
            aria-label={t(lang, playing ? 'pause' : 'play')}
            onClick={toggle}
            className="rounded-full bg-gold p-2.5 text-ink"
          >
            {playing ? <Pause size={18} /> : <Play size={18} />}
          </button>
          <button type="button" aria-label={t(lang, 'nextAyah')} disabled={ayah >= surah.count} onClick={() => step(1)} className={small}>
            <SkipForward size={16} className="rtl:-scale-x-100" />
          </button>
        </div>
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-red-300">{t(lang, 'recitationError')}</p>}
    </section>
  )
}
