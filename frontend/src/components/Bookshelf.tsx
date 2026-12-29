import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'

type ShelfItem = {
  to: string
  title: string
  subtitle?: string
  number?: number
}

const LEATHER = {
  quran: ['#1c5c3c', '#144a31', '#22694a', '#0f3d2b', '#1a5546'],
  library: ['#6f2323', '#23395b', '#5b3a1e', '#4a1f3a', '#2f4a32', '#7a4a1c'],
}

const HEIGHTS = [100, 94, 98, 91, 96, 93, 99]

// Spines are small, so vowel marks are dropped there; the link label keeps the full title.
function spineTitle(title: string) {
  return title.replace(/[\u0640\u064B-\u065F\u0670\u06D6-\u06ED]/g, '').replace(/\u0671/g, '\u0627')
}

export function Bookshelf({
  title,
  items,
  kind,
  compact = false,
}: {
  title: string
  items: ShelfItem[]
  kind: 'quran' | 'library'
  compact?: boolean
}) {
  const leather = LEATHER[kind]

  return (
    <section className={`bookcase bookcase-${kind} ${compact ? 'bookcase-compact' : ''}`}>
      <h2 className="bookcase-crown display">{title}</h2>
      <div className="bookcase-shelves">
        {items.map((item, index) => (
          <div key={item.to} className="book-slot">
            <Link
              to={item.to}
              title={item.subtitle || item.title}
              aria-label={item.subtitle ? `${item.title} · ${item.subtitle}` : item.title}
              className="book"
              style={
                {
                  '--leather': leather[(index * 3 + Math.floor(index / 4)) % leather.length],
                  height: `${HEIGHTS[index % HEIGHTS.length]}%`,
                } as CSSProperties
              }
            >
              <span className="book-title">{spineTitle(item.title)}</span>
              <span className="book-mark" aria-hidden="true">{item.number ?? '۞'}</span>
            </Link>
          </div>
        ))}
      </div>
    </section>
  )
}
