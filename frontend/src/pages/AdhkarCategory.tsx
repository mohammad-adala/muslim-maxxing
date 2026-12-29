import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { api } from '../lib/api'
import { t } from '../lib/i18n'
import { markStudied } from '../lib/storage'
import type { AdhkarCategory as Category } from '../lib/types'

export function AdhkarCategory() {
  const { id = '1' } = useParams()
  const { lang, setProgress } = useApp()
  const [category, setCategory] = useState<Category | null>(null)
  const [counts, setCounts] = useState<Record<number, number>>({})
  const [error, setError] = useState('')

  useEffect(() => {
    api.adhkarCategory(Number(id)).then(setCategory).catch((e: Error) => setError(e.message))
  }, [id])

  if (error) return <p className="text-red-300">{error}</p>
  if (!category) return <p className="text-muted">{t(lang, 'loading')}</p>

  return (
    <div className="space-y-4">
      <Link to="/adhkar" className="text-sm text-gold">{t(lang, 'adhkar')}</Link>
      <h1 className="arabic text-4xl text-gold-soft">{category.title_ar}</h1>
      <p className="text-muted">{category.title_en}</p>
      {category.items.map((item) => {
        const current = counts[item.id] || 0
        return (
          <article key={item.id} className="arch-frame rounded-[28px] p-5">
            <p className="arabic text-2xl text-gold-soft">{item.arabic}</p>
            <p className="mt-3 text-cream/90">{item.english}</p>
            <button
              type="button"
              onClick={() => {
                const next = Math.min(item.count, current + 1)
                setCounts((prev) => ({ ...prev, [item.id]: next }))
                if (next >= item.count) {
                  setProgress(markStudied(`adhkar:${category.id}:${item.id}`, `/adhkar/${category.id}`))
                }
              }}
              className="mt-4 rounded-full bg-gold px-4 py-2 text-ink"
            >
              {t(lang, 'repeats')} {current}/{item.count}
            </button>
          </article>
        )
      })}
    </div>
  )
}
