import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BookmarkButton } from '../components/BookmarkButton'
import { useApp } from '../context/AppContext'
import { api } from '../lib/api'
import { t } from '../lib/i18n'
import { markStudied, rememberPath } from '../lib/storage'
import type { HadithDetail } from '../lib/types'

export function HadithPage() {
  const { id = '', number = '1' } = useParams()
  const { lang, progress, setProgress } = useApp()
  const [hadith, setHadith] = useState<HadithDetail | null>(null)
  const [error, setError] = useState('')
  const studyId = `hadith:${id}:${number}`

  useEffect(() => {
    rememberPath(`/hadith/${id}/${number}`)
    api.hadith(id, number).then(setHadith).catch((e: Error) => setError(e.message))
  }, [id, number])

  if (error) return <p className="text-red-300">{error}</p>
  if (!hadith) return <p className="text-muted">{t(lang, 'loading')}</p>

  // Neighbours come from the API where numbering is irregular, such as 3919b.
  const previous = hadith.previous === undefined ? Math.max(1, parseInt(number, 10) - 1) : hadith.previous
  const next = hadith.next ?? parseInt(number, 10) + 1

  return (
    <article className="arch-frame space-y-4 rounded-[28px] p-6">
      <Link to={`/hadith/${id}`} className="text-sm text-gold">{t(lang, 'hadith')}</Link>
      <h1 className="display text-3xl">#{hadith.number}</h1>
      <p className="arabic text-3xl leading-loose text-gold-soft">{hadith.arabic}</p>
      <p className="text-lg leading-8 text-cream/90">{hadith.english}</p>
      <div className="flex gap-3">
        {previous !== null && (
          <Link to={`/hadith/${id}/${previous}`} className="rounded-full border border-gold/30 px-4 py-2">
            ←
          </Link>
        )}
        <Link to={`/hadith/${id}/${next}`} className="rounded-full border border-gold/30 px-4 py-2">
          →
        </Link>
        <button
          type="button"
          onClick={() => setProgress(markStudied(studyId, `/hadith/${id}/${number}`))}
          className="rounded-full bg-gold px-4 py-2 text-ink"
        >
          {progress.read.includes(studyId) ? t(lang, 'studied') : t(lang, 'markRead')}
        </button>
        <BookmarkButton
          bookmark={{
            id: studyId,
            title: `${id} #${hadith.number}`,
            path: `/hadith/${id}/${number}`,
          }}
        />
      </div>
    </article>
  )
}
