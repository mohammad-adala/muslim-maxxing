import { useEffect, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { BookmarkButton } from '../components/BookmarkButton'
import { ReciterSelect } from '../components/RecitationPlayer'
import { useApp } from '../context/AppContext'
import { useRecitation, type RecitedSurah } from '../context/RecitationContext'
import { api } from '../lib/api'
import { t } from '../lib/i18n'
import { markStudied, rememberPath } from '../lib/storage'
import type { SurahDetail, SurahSummary, Tafsir } from '../lib/types'

export function QuranReader() {
  const { number } = useParams()
  const location = useLocation()
  const { lang, progress, setProgress } = useApp()
  const recitation = useRecitation()
  const [surahs, setSurahs] = useState<SurahSummary[]>([])
  const [surah, setSurah] = useState<SurahDetail | null>(null)
  const [tafsir, setTafsir] = useState<Record<number, Tafsir>>({})
  const [openAyah, setOpenAyah] = useState<number | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const n = Number(number)
    rememberPath(`/quran/${n}`)
    api.surah(n).then(setSurah).catch((e: Error) => setError(e.message))
  }, [number])

  useEffect(() => {
    api.surahs().then(setSurahs).catch((e: Error) => setError(e.message))
  }, [])

  useEffect(() => {
    if (!surah || !location.hash) return
    const target = document.getElementById(location.hash.slice(1))
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [surah, location.hash])

  const isReciting = surah !== null && recitation.surah?.number === surah.number
  // The basmala is printed with ayah 1, so that card stays lit while it is recited.
  const activeAyah = isReciting ? Math.max(recitation.ayah, 1) : null

  useEffect(() => {
    if (!activeAyah || !recitation.playing) return
    const card = document.getElementById(`ayah-${activeAyah}`)
    if (!card) return
    const { top, bottom } = card.getBoundingClientRect()
    if (top >= 80 && bottom <= window.innerHeight - 200) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    card.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
  }, [activeAyah, recitation.playing])

  async function loadTafsir(ayah: number) {
    if (!surah) return
    setOpenAyah((current) => (current === ayah ? null : ayah))
    if (tafsir[ayah]) return
    try {
      const data = await api.tafsir(surah.number, ayah)
      setTafsir((current) => ({ ...current, [ayah]: data }))
    } catch (e) {
      setError((e as Error).message)
    }
  }

  if (error) return <p className="text-red-300">{error}</p>
  if (!surah) return <p className="text-muted">{t(lang, 'loading')}</p>

  const recited: RecitedSurah | null = surahs.length
    ? {
        number: surah.number,
        name: surah.name,
        englishName: surah.englishName,
        count: surah.ayahs.length,
        offset: surahs
          .filter((item) => item.number < surah.number)
          .reduce((total, item) => total + item.numberOfAyahs, 0),
      }
    : null

  return (
    <div className="space-y-4">
      <Link to="/library" className="text-sm text-gold">{t(lang, 'library')}</Link>
      <header className="parchment rounded-[28px] p-6 text-center">
        <p className="arabic text-4xl text-[#1d4a32]">{surah.name}</p>
        <h1 className="display mt-2 text-3xl">{surah.englishName}</h1>
        <p className="opacity-70">{surah.englishNameTranslation}</p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            disabled={!recited}
            onClick={() => (isReciting ? recitation.toggle() : recited && recitation.playSurah(recited))}
            className="inline-flex items-center gap-2 rounded-full bg-[#1d4a32] px-5 py-2 text-cream disabled:opacity-50"
          >
            {isReciting && recitation.playing ? <Pause size={18} /> : <Play size={18} />}
            {t(lang, isReciting && recitation.playing ? 'pause' : 'playSurah')}
          </button>
          <ReciterSelect className="max-w-full rounded-full border border-[#6b4226]/40 bg-transparent px-4 py-2" />
        </div>
      </header>
      {surah.ayahs.map((ayah) => {
        const id = `quran:${surah.number}:${ayah.number}`
        const studied = progress.read.includes(id)
        const active = activeAyah === ayah.number
        const sounding = active && recitation.playing
        return (
          <article id={`ayah-${ayah.number}`} key={ayah.number} aria-current={active || undefined} className={`parchment scroll-mt-20 rounded-[28px] p-5 ${active ? 'outline-4 outline-gold' : ''}`}>
            <p className="text-xs opacity-70">{ayah.number}</p>
            <p className="arabic mt-2 text-3xl text-[#1d4a32]">{ayah.arabic}</p>
            <p className="mt-3 leading-7">{ayah.english}</p>
            <div className="mt-3 flex flex-wrap gap-4">
              <button
                type="button"
                disabled={!recited}
                aria-label={`${t(lang, sounding ? 'pause' : 'listen')} ${ayah.number}`}
                onClick={() => (active ? recitation.toggle() : recited && recitation.playAyah(recited, ayah.number))}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1d4a32]"
              >
                {sounding ? <Pause size={16} /> : <Play size={16} />}
                {t(lang, sounding ? 'pause' : 'listen')}
              </button>
              <button
                type="button"
                onClick={() => setProgress(markStudied(id, `/quran/${surah.number}`))}
                className="text-sm text-[#6b4226]"
              >
                {studied ? t(lang, 'studied') : t(lang, 'markRead')}
              </button>
              <button type="button" onClick={() => loadTafsir(ayah.number)} className="text-sm text-[#6b4226]">
                {t(lang, 'tafsir')}
              </button>
              <BookmarkButton
                className="text-[#6b4226]"
                bookmark={{
                  id,
                  title: `${surah.englishName} ${ayah.number}`,
                  path: `/quran/${surah.number}#ayah-${ayah.number}`,
                }}
              />
            </div>
            {openAyah === ayah.number && tafsir[ayah.number] && (
              <div className="mt-4 space-y-3 rounded-2xl bg-[#efe2c0] p-4">
                <p className="text-sm opacity-70">{t(lang, 'jalalayn')}</p>
                <p className="arabic text-xl leading-loose">{tafsir[ayah.number].jalalayn}</p>
                <p className="text-sm opacity-70">{t(lang, 'muyassar')}</p>
                <p className="arabic text-xl leading-loose">{tafsir[ayah.number].muyassar}</p>
              </div>
            )}
          </article>
        )
      })}
    </div>
  )
}
