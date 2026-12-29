import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { api } from '../lib/api'
import { t } from '../lib/i18n'
import { rememberPath } from '../lib/storage'
import type { HadithItem } from '../lib/types'

type SectionData = {
  collection: string
  section: number | string
  title: string
  title_ar?: string
  hadiths: HadithItem[]
}

export function SectionPage() {
  const { id = '', section = '1' } = useParams()
  const { lang } = useApp()
  const [data, setData] = useState<SectionData | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    rememberPath(`/hadith/${id}/section/${section}`)
    api.section(id, section).then(setData).catch((e: Error) => setError(e.message))
  }, [id, section])

  if (error) return <p className="text-red-300">{error}</p>
  if (!data) return <p className="text-muted">{t(lang, 'loading')}</p>

  return (
    <div className="space-y-4">
      <Link to={`/hadith/${id}`} className="text-sm text-gold">{t(lang, 'sections')}</Link>
      <h1 className="display text-3xl">{lang === 'ar' && data.title_ar ? data.title_ar : data.title}</h1>
      {data.hadiths.map((hadith) => (
        <Link key={hadith.number} to={`/hadith/${id}/${hadith.number}`} className="arch-frame block rounded-[28px] p-5">
          <p className="text-xs text-muted">#{hadith.number}</p>
          <p className="arabic mt-2 text-2xl text-gold-soft line-clamp-3">{hadith.arabic}</p>
          <p className="mt-2 line-clamp-3 text-cream/90">{hadith.english}</p>
        </Link>
      ))}
    </div>
  )
}
