import { useEffect } from 'react'
import { BookOpen, Clock3, Home, Languages, Radio, Sparkles } from 'lucide-react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { useRecitation } from '../context/RecitationContext'
import { t } from '../lib/i18n'
import { MosquePhoto } from './MosquePhoto'
import { RadioPlayer } from './RadioPlayer'
import { RecitationPlayer } from './RecitationPlayer'

const links = [
  { to: '/home', key: 'home' as const, icon: Home },
  { to: '/prayer', key: 'prayer' as const, icon: Clock3 },
  { to: '/library', key: 'library' as const, icon: BookOpen },
  { to: '/radio', key: 'radio' as const, icon: Radio },
  { to: '/adhkar', key: 'adhkar' as const, icon: Sparkles },
]

export function Layout() {
  const { lang, setLang, city } = useApp()
  const { surah: recited } = useRecitation()
  const location = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  return (
    <div className="mosque-shell relative min-h-screen text-cream">
      <MosquePhoto dim={location.pathname !== '/home'} />
      <header className="sticky top-0 z-20 border-b border-gold/25 bg-[#07140f]/78 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <NavLink to="/home" className="display text-3xl text-gold">
            {t(lang, 'brand')}
          </NavLink>
          <nav className="hidden items-center gap-1 md:flex">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `rounded-full px-3 py-1.5 text-sm ${isActive ? 'bg-gold text-ink' : 'text-gold-soft hover:text-cream'}`
                }
              >
                {t(lang, link.key)}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            {city && (
              <span className="hidden rounded-full border border-gold/30 px-3 py-1 text-xs text-gold-soft sm:inline">
                {lang === 'ar' ? city.name_ar : city.name_en}
              </span>
            )}
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-3 py-1.5 text-sm text-gold-soft"
            >
              <Languages size={16} />
              {t(lang, 'language')}
            </button>
          </div>
        </div>
      </header>
      <main className="relative z-10 mx-auto min-w-0 max-w-7xl px-4 py-6 pb-44 md:pb-32">
        <Outlet />
      </main>
      {(recited || location.pathname !== '/radio') && (
        <div className="fixed inset-x-0 bottom-16 z-20 px-3 md:bottom-3">
          <div className="mx-auto max-w-2xl">
            {recited ? <RecitationPlayer /> : <RadioPlayer compact />}
          </div>
        </div>
      )}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-gold/20 bg-[#0b1c14] md:hidden">
        <div className="grid grid-cols-5">
          {links.map((link) => {
            const Icon = link.icon
            return (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-1 py-3 text-xs ${isActive ? 'text-gold' : 'text-muted'}`
                }
              >
                <Icon size={18} />
                {t(lang, link.key)}
              </NavLink>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
