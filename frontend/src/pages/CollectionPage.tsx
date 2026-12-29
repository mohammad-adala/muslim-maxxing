import { useEffect, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { api } from '../lib/api'
import { t } from '../lib/i18n'
import type { Collection, HadithItem } from '../lib/types'

export function CollectionPage() {
  const { id = '' } = useParams()
  const { lang } = useApp()
  const [collection, setCollection] = useState<Collection | null>(null)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<HadithItem[]>([])
  const [error, setError] = useState('')
  const [searching, setSearching] = useState(false)

  useEffect(() => {
    api.collection(id).then(setCollection).catch((e: Error) => setError(e.message))
  }, [id])

  async function onSearch(event: FormEvent) {
    event.preventDefault()
    if (query.trim().length < 2) return
    setSearching(true)
    try {
      const data = await api.search(query.trim(), id)
      setResults(data)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSearching(false)
    }
  }

  if (error) return <p className="text-red-300">{error}</p>
  if (!collection) return <p className="text-muted">{t(lang, 'loading')}</p>

  return (
    <div className="space-y-5">
      <Link to="/library" className="text-sm text-gold">{t(lang, 'library')}</Link>
      <header>
        <p className="arabic text-4xl text-gold-soft">{collection.name_ar}</p>
        <h1 className="display text-3xl">{collection.name_en}</h1>
      </header>
      <form onSubmit={onSearch} className="flex gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t(lang, 'searchHadith')}
          className="flex-1 rounded-2xl border border-gold/30 bg-[#10261b] px-4 py-3 outline-none"
        />
        <button type="submit" className="rounded-2xl bg-gold px-4 py-3 text-ink">
          {searching ? t(lang, 'loading') : t(lang, 'open')}
        </button>
      </form>
      {results.length > 0 && (
        <div className="space-y-3">
          {results.map((item) => (
            <Link key={item.number} to={`/hadith/${id}/${item.number}`} className="arch-frame block rounded-[22px] p-4">
              <p className="text-xs text-muted">#{item.number}</p>
              <p className="mt-2 line-clamp-3">{item.english}</p>
            </Link>
          ))}
        </div>
      )}
      <h2 className="display text-2xl">{t(lang, 'sections')}</h2>
      <div className="grid gap-2">
        {(collection.sections || []).map((section) => (
          <Link
            key={section.number}
            to={`/hadith/${id}/section/${section.number}`}
            className="arch-frame block rounded-[22px] px-4 py-3 hover:border-gold"
          >
            {section.number !== 0 && <span className="text-muted">{section.number}. </span>}
            {lang === 'ar' && section.title_ar ? section.title_ar : section.title}
          </Link>
        ))}
      </div>
    </div>
  )
}
