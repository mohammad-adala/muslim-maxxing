import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Bookshelf } from '../components/Bookshelf'
import { useApp } from '../context/AppContext'
import { api } from '../lib/api'
import { t } from '../lib/i18n'
import { getBookmarks } from '../lib/storage'
import type { Bookmark, Collection, DivineName, QuranMatch, SurahSummary } from '../lib/types'

type Tab = 'quran' | 'hadith' | 'names' | 'search' | 'saved'

export function Library() {
  const { lang } = useApp()
  const [tab, setTab] = useState<Tab>('quran')
  const [surahs, setSurahs] = useState<SurahSummary[]>([])
  const [collections, setCollections] = useState<Collection[]>([])
  const [names, setNames] = useState<DivineName[]>([])
  const [query, setQuery] = useState('')
  const [matches, setMatches] = useState<QuranMatch[]>([])
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([])
  const [error, setError] = useState('')
  const [searching, setSearching] = useState(false)

  useEffect(() => {
    Promise.all([api.surahs(), api.collections(), api.names()])
      .then(([s, c, n]) => {
        setSurahs(s)
        setCollections(c)
        setNames(n)
      })
      .catch((e: Error) => setError(e.message))
  }, [])

  useEffect(() => {
    if (tab === 'saved') setBookmarks(getBookmarks())
  }, [tab])

  async function onSearch(event: FormEvent) {
    event.preventDefault()
    if (query.trim().length < 2) return
    setSearching(true)
    try {
      setMatches(await api.quranSearch(query.trim()))
      setError('')
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSearching(false)
    }
  }

  const tabs: Array<{ id: Tab; key: 'quran' | 'hadith' | 'names' | 'search' | 'saved' }> = [
    { id: 'quran', key: 'quran' },
    { id: 'hadith', key: 'hadith' },
    { id: 'names', key: 'names' },
    { id: 'search', key: 'search' },
    { id: 'saved', key: 'saved' },
  ]

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-full px-4 py-2 ${tab === item.id ? 'bg-gold text-ink' : 'border border-gold/30 text-gold-soft'}`}
          >
            {t(lang, item.key)}
          </button>
        ))}
        <Link to="/quiz" className="rounded-full border border-gold/30 px-4 py-2 text-gold">
          {t(lang, 'quiz')}
        </Link>
      </div>
      {error && <p className="text-red-300">{error}</p>}
      {tab === 'quran' && (
        <Bookshelf
          title={t(lang, 'quranShelf')}
          kind="quran"
          items={surahs.map((surah) => ({
            to: `/quran/${surah.number}`,
            title: lang === 'ar' ? surah.name.replace('سُورَةُ ', '') : surah.englishName,
            subtitle: `${surah.number} · ${lang === 'ar' ? surah.englishName : surah.name}`,
            number: surah.number,
          }))}
        />
      )}
      {tab === 'hadith' && (
        <Bookshelf
          title={t(lang, 'libraryShelf')}
          kind="library"
          items={collections.map((collection) => ({
            to: `/hadith/${collection.id}`,
            title: lang === 'ar' ? collection.name_ar : collection.name_en,
            subtitle: lang === 'ar' ? collection.name_en : collection.name_ar,
          }))}
        />
      )}
      {tab === 'names' && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {names.map((name) => (
            <article key={name.number} className="arch-frame rounded-[24px] p-4">
              <p className="text-xs text-muted">{name.number}</p>
              <p className="arabic mt-1 text-3xl text-gold-soft">{name.arabic}</p>
              <p className="mt-1">{name.transliteration}</p>
              <p className="text-sm text-muted">{name.meaning}</p>
            </article>
          ))}
        </div>
      )}
      {tab === 'search' && (
        <div className="space-y-4">
          <form onSubmit={onSearch} className="flex gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(lang, 'searchQuran')}
              className="flex-1 rounded-2xl border border-gold/30 bg-[#10261b] px-4 py-3 outline-none"
            />
            <button type="submit" className="rounded-2xl bg-gold px-4 py-3 text-ink">
              {searching ? t(lang, 'loading') : t(lang, 'search')}
            </button>
          </form>
          {matches.length === 0 && query.length >= 2 && !searching && (
            <p className="text-muted">{t(lang, 'noResults')}</p>
          )}
          {matches.map((match) => (
            <Link
              key={`${match.surah}:${match.ayah}`}
              to={`/quran/${match.surah}#ayah-${match.ayah}`}
              className="parchment block rounded-[22px] p-4"
            >
              <p className="text-xs opacity-70">
                {lang === 'ar' ? match.name_ar : match.name_en} · {match.ayah}
              </p>
              <p className="mt-2 leading-7">{match.text}</p>
            </Link>
          ))}
        </div>
      )}
      {tab === 'saved' && (
        <div className="space-y-3">
          {bookmarks.length === 0 && <p className="text-muted">{t(lang, 'noBookmarks')}</p>}
          {bookmarks.map((item) => (
            <Link key={item.id} to={item.path} className="arch-frame block rounded-[22px] p-4 hover:border-gold">
              {item.title}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
