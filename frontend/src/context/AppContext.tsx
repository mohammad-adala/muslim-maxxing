import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { City, Lang, ProgressState } from '../lib/types'
import {
  getCity,
  getLang,
  getMethod,
  getProgress,
  getSchool,
  setCity as persistCity,
  setLang as persistLang,
  setMethod as persistMethod,
  setSchool as persistSchool,
} from '../lib/storage'

type AppContextValue = {
  lang: Lang
  setLang: (lang: Lang) => void
  city: City | null
  setCity: (city: City) => void
  method: string
  setMethod: (method: string) => void
  school: string
  setSchool: (school: string) => void
  progress: ProgressState
  setProgress: (progress: ProgressState) => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(getLang)
  const [city, setCityState] = useState<City | null>(getCity)
  const [method, setMethodState] = useState(getMethod)
  const [school, setSchoolState] = useState(getSchool)
  const [progress, setProgress] = useState<ProgressState>(getProgress)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  }, [lang])

  const value = useMemo<AppContextValue>(
    () => ({
      lang,
      setLang: (next) => {
        persistLang(next)
        setLangState(next)
      },
      city,
      setCity: (next) => {
        persistCity(next)
        setCityState(next)
        if (next.method_id) {
          persistMethod(String(next.method_id))
          setMethodState(String(next.method_id))
        }
      },
      method,
      setMethod: (next) => {
        persistMethod(next)
        setMethodState(next)
      },
      school,
      setSchool: (next) => {
        persistSchool(next)
        setSchoolState(next)
      },
      progress,
      setProgress,
    }),
    [lang, city, method, school, progress],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
