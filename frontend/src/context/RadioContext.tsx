import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { radioStations, type RadioStation } from '../lib/radios'

type RadioContextValue = {
  stations: RadioStation[]
  current: RadioStation | null
  playing: boolean
  volume: number
  error: string
  play: (station: RadioStation) => void
  toggle: () => void
  stop: () => void
  setVolume: (volume: number) => void
  step: (direction: number) => void
}

const RadioContext = createContext<RadioContextValue | null>(null)
const STATION_KEY = 'ilm.radio'

export function RadioProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [current, setCurrent] = useState<RadioStation | null>(() => {
    const raw = localStorage.getItem(STATION_KEY)
    return raw ? (JSON.parse(raw) as RadioStation) : radioStations[0] ?? null
  })
  const [playing, setPlaying] = useState(false)
  const [volume, setVolumeState] = useState(0.85)
  const [error, setError] = useState('')

  useEffect(() => {
    const audio = new Audio()
    audio.preload = 'none'
    audioRef.current = audio
    const onEnded = () => setPlaying(false)
    const onError = () => {
      setPlaying(false)
      setError('stream')
    }
    audio.addEventListener('ended', onEnded)
    audio.addEventListener('error', onError)
    return () => {
      audio.pause()
      audio.removeEventListener('ended', onEnded)
      audio.removeEventListener('error', onError)
    }
  }, [])

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume
  }, [volume])

  async function play(station: RadioStation) {
    const audio = audioRef.current
    if (!audio) return
    setError('')
    setCurrent(station)
    localStorage.setItem(STATION_KEY, JSON.stringify(station))
    if (audio.src !== station.url) {
      audio.src = station.url
    }
    try {
      await audio.play()
      setPlaying(true)
    } catch {
      setPlaying(false)
      setError('stream')
    }
  }

  function toggle() {
    const audio = audioRef.current
    if (!audio || !current) return
    if (playing) {
      audio.pause()
      setPlaying(false)
      return
    }
    void play(current)
  }

  function stop() {
    audioRef.current?.pause()
    setPlaying(false)
  }

  function step(direction: number) {
    if (!current) return
    const index = radioStations.findIndex((station) => station.id === current.id)
    const next = radioStations[(index + direction + radioStations.length) % radioStations.length]
    void play(next)
  }

  const value = useMemo<RadioContextValue>(
    () => ({
      stations: radioStations,
      current,
      playing,
      volume,
      error,
      play,
      toggle,
      stop,
      setVolume: setVolumeState,
      step,
    }),
    [current, playing, volume, error],
  )

  return <RadioContext.Provider value={value}>{children}</RadioContext.Provider>
}

export function useRadio() {
  const ctx = useContext(RadioContext)
  if (!ctx) throw new Error('useRadio must be used within RadioProvider')
  return ctx
}
