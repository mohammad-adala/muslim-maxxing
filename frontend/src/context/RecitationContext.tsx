import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { ayahAudioUrl, reciters, type Reciter } from '../lib/reciters'
import { useRadio } from './RadioContext'

export type RecitedSurah = {
  number: number
  name: string
  englishName: string
  count: number
  /** Ayahs in the Quran before this surah. */
  offset: number
}

type RecitationContextValue = {
  surah: RecitedSurah | null
  /** 0 while the opening basmala is being recited. */
  ayah: number
  playing: boolean
  repeat: boolean
  error: boolean
  reciter: Reciter
  playSurah: (surah: RecitedSurah) => void
  playAyah: (surah: RecitedSurah, ayah: number) => void
  toggle: () => void
  step: (direction: number) => void
  close: () => void
  setRepeat: (repeat: boolean) => void
  setReciter: (id: string) => void
}

const RecitationContext = createContext<RecitationContextValue | null>(null)
const RECITER_KEY = 'ilm.reciter'

// The files leave out the basmala. Al-Fatiha has it as ayah 1 and At-Tawbah has none.
function firstAyah(surah: RecitedSurah) {
  return surah.number === 1 || surah.number === 9 ? 1 : 0
}

function audioUrl(reciter: Reciter, surah: RecitedSurah, ayah: number) {
  return ayahAudioUrl(reciter, ayah === 0 ? 1 : surah.offset + ayah)
}

export function RecitationProvider({ children }: { children: ReactNode }) {
  const radio = useRadio()
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const preloadRef = useRef<HTMLAudioElement | null>(null)
  const onEndedRef = useRef<() => void>(() => {})
  const [surah, setSurah] = useState<RecitedSurah | null>(null)
  const [ayah, setAyah] = useState(1)
  const [playing, setPlaying] = useState(false)
  const [repeat, setRepeat] = useState(false)
  const [error, setError] = useState(false)
  const [reciter, setReciterState] = useState<Reciter>(
    () => reciters.find((item) => item.id === localStorage.getItem(RECITER_KEY)) ?? reciters[0],
  )

  useEffect(() => {
    const audio = new Audio()
    audioRef.current = audio
    const onEnded = () => onEndedRef.current()
    // Also covers pauses from headphones or the operating system.
    const onPause = () => {
      if (audio.paused && !audio.ended) setPlaying(false)
    }
    audio.addEventListener('ended', onEnded)
    audio.addEventListener('pause', onPause)
    return () => {
      audio.removeEventListener('ended', onEnded)
      audio.removeEventListener('pause', onPause)
      audio.pause()
    }
  }, [])

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = radio.volume
  }, [radio.volume])

  useEffect(() => {
    if (radio.playing) audioRef.current?.pause()
  }, [radio.playing])

  async function start() {
    const audio = audioRef.current
    if (!audio) return
    radio.stop()
    setError(false)
    setPlaying(true)
    try {
      await audio.play()
    } catch (e) {
      // AbortError only means another ayah or a pause replaced this request.
      if ((e as Error).name === 'AbortError') return
      setPlaying(false)
      setError(true)
    }
  }

  function load(nextSurah: RecitedSurah, nextAyah: number, voice = reciter, autoplay = true) {
    const audio = audioRef.current
    if (!audio) return
    setSurah(nextSurah)
    setAyah(nextAyah)
    setError(false)
    audio.src = audioUrl(voice, nextSurah, nextAyah)
    if (!autoplay) return
    void start()
    if (nextAyah < nextSurah.count) {
      const preload = new Audio()
      preload.preload = 'auto'
      preload.src = audioUrl(voice, nextSurah, nextAyah + 1)
      preloadRef.current = preload
    }
  }

  function close() {
    audioRef.current?.pause()
    preloadRef.current = null
    setPlaying(false)
    setError(false)
    setSurah(null)
  }

  useEffect(() => {
    onEndedRef.current = () => {
      if (!surah) return
      if (repeat && ayah > 0) void start()
      else if (ayah < surah.count) load(surah, ayah + 1)
      else close()
    }
  })

  function toggle() {
    const audio = audioRef.current
    if (!audio || !surah) return
    if (playing) {
      audio.pause()
      setPlaying(false)
    } else if (audio.error) {
      load(surah, ayah)
    } else {
      void start()
    }
  }

  function step(direction: number) {
    if (!surah) return
    const next = ayah + direction
    if (next >= 1 && next <= surah.count) load(surah, next)
  }

  function setReciter(id: string) {
    const next = reciters.find((item) => item.id === id)
    if (!next) return
    localStorage.setItem(RECITER_KEY, id)
    setReciterState(next)
    if (surah) load(surah, ayah, next, playing)
  }

  return (
    <RecitationContext.Provider
      value={{
        surah,
        ayah,
        playing,
        repeat,
        error,
        reciter,
        playSurah: (next) => load(next, firstAyah(next)),
        playAyah: (next, number) => load(next, number),
        toggle,
        step,
        close,
        setRepeat,
        setReciter,
      }}
    >
      {children}
    </RecitationContext.Provider>
  )
}

export function useRecitation() {
  const ctx = useContext(RecitationContext)
  if (!ctx) throw new Error('useRecitation must be used within RecitationProvider')
  return ctx
}
