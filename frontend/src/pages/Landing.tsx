import { useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { MosquePhoto } from '../components/MosquePhoto'
import { useApp } from '../context/AppContext'
import { t } from '../lib/i18n'
import { setEntered } from '../lib/storage'

gsap.registerPlugin(useGSAP)

export function Landing() {
  const root = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const { lang, setLang } = useApp()

  useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      tl.fromTo('.hero-kicker', { y: 16 }, { y: 0, duration: 0.6 })
        .fromTo('.hero-title', { y: 28 }, { y: 0, duration: 0.8 }, '-=0.3')
        .fromTo('.hero-copy', { y: 18 }, { y: 0, duration: 0.6 }, '-=0.4')
        .fromTo('.hero-cta', { y: 12 }, { y: 0, duration: 0.5 }, '-=0.3')
    },
    { scope: root },
  )

  return (
    <div ref={root} className="relative min-h-screen overflow-hidden bg-ink">
      <MosquePhoto />
      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <div className="arch-frame max-w-xl rounded-[32px] px-8 py-10">
        <p className="hero-kicker mb-3 text-sm tracking-[0.35em] text-gold uppercase">بسم الله · Ensan</p>
        <h1 className="hero-title display text-6xl text-cream md:text-8xl">{t(lang, 'brand')}</h1>
        <p className="hero-copy mt-4 max-w-xl text-lg text-gold-soft">{t(lang, 'tagline')}</p>
        <div className="hero-cta mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setEntered()
              navigate('/home')
            }}
            className="rounded-full bg-gold px-6 py-3 font-medium text-ink"
          >
            {t(lang, 'enter')}
          </button>
          <button
            type="button"
            onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
            className="rounded-full border border-gold/40 px-5 py-3 text-gold-soft"
          >
            {t(lang, 'language')}
          </button>
        </div>
        </div>
      </div>
      <p className="absolute bottom-3 left-0 right-0 z-10 px-4 text-center text-[11px] text-gold-soft/70">
        Great Mosque of Kairouan · Dennis G. Jarvis · CC BY-SA 2.0
      </p>
    </div>
  )
}
