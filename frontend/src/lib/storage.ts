import type { Bookmark, City, Lang, ProgressState } from './types'

const KEYS = {
  lang: 'ilm.lang',
  city: 'ilm.city',
  method: 'ilm.method',
  school: 'ilm.school',
  entered: 'ilm.entered',
  progress: 'ilm.progress',
  bookmarks: 'ilm.bookmarks',
}

export function getLang(): Lang {
  return localStorage.getItem(KEYS.lang) === 'ar' ? 'ar' : 'en'
}

export function setLang(lang: Lang) {
  localStorage.setItem(KEYS.lang, lang)
}

export function getCity(): City | null {
  const raw = localStorage.getItem(KEYS.city)
  return raw ? (JSON.parse(raw) as City) : null
}

export function setCity(city: City) {
  localStorage.setItem(KEYS.city, JSON.stringify(city))
}

export function getMethod(): string {
  return localStorage.getItem(KEYS.method) || '3'
}

export function setMethod(method: string) {
  localStorage.setItem(KEYS.method, method)
}

export function getSchool(): string {
  return localStorage.getItem(KEYS.school) || '0'
}

export function setSchool(school: string) {
  localStorage.setItem(KEYS.school, school)
}

export function hasEntered(): boolean {
  return localStorage.getItem(KEYS.entered) === '1'
}

export function setEntered() {
  localStorage.setItem(KEYS.entered, '1')
}

export function getProgress(): ProgressState {
  const raw = localStorage.getItem(KEYS.progress)
  if (!raw) return { xp: 0, read: [], lastPath: '/library' }
  return JSON.parse(raw) as ProgressState
}

export function markStudied(id: string, path: string): ProgressState {
  const current = getProgress()
  if (!current.read.includes(id)) {
    current.read.push(id)
    current.xp += 10
  }
  current.lastPath = path
  localStorage.setItem(KEYS.progress, JSON.stringify(current))
  return current
}

export function rememberPath(path: string) {
  const current = getProgress()
  current.lastPath = path
  localStorage.setItem(KEYS.progress, JSON.stringify(current))
}

export function getBookmarks(): Bookmark[] {
  const raw = localStorage.getItem(KEYS.bookmarks)
  return raw ? (JSON.parse(raw) as Bookmark[]) : []
}

export function toggleBookmark(bookmark: Bookmark): Bookmark[] {
  const current = getBookmarks()
  const next = current.some((item) => item.id === bookmark.id)
    ? current.filter((item) => item.id !== bookmark.id)
    : [bookmark, ...current]
  localStorage.setItem(KEYS.bookmarks, JSON.stringify(next))
  return next
}

export function isBookmarked(id: string): boolean {
  return getBookmarks().some((item) => item.id === id)
}
