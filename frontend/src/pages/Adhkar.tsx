import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { api } from '../lib/api'
import { t } from '../lib/i18n'
import type { AdhkarCategory } from '../lib/types'

export function Adhkar() {
  const { lang } = useApp()
  const [items, setItems] = useState<AdhkarCategory[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    api.adhkar().then(setItems).catch((e: Error) => setError(e.message))
  }, [])

  if (error) return <p className="text-red-300">{error}</p>

  return (
    <div className="space-y-4">
      <h1 className="display text-4xl">{t(lang, 'adhkar')}</h1>
      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((category) => (
          <Link key={category.id} to={`/adhkar/${category.id}`} className="arch-frame block rounded-[24px] p-4 hover:border-gold">
            <p className="arabic text-2xl text-gold-soft">{category.title_ar}</p>
            <p className="text-sm text-muted">{category.title_en}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
