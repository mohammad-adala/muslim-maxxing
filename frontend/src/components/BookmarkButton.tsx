import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { t } from '../lib/i18n'
import { isBookmarked, toggleBookmark } from '../lib/storage'
import type { Bookmark } from '../lib/types'

export function BookmarkButton({ bookmark, className = 'text-gold' }: { bookmark: Bookmark; className?: string }) {
  const { lang } = useApp()
  const [saved, setSaved] = useState(() => isBookmarked(bookmark.id))

  return (
    <button
      type="button"
      onClick={() => {
        toggleBookmark(bookmark)
        setSaved(isBookmarked(bookmark.id))
      }}
      className={`text-sm ${className}`}
    >
      {saved ? t(lang, 'bookmarked') : t(lang, 'bookmark')}
    </button>
  )
}
