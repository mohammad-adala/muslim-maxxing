import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { api } from '../lib/api'
import { t } from '../lib/i18n'
import type { QuizQuestion } from '../lib/types'

export function Quiz() {
  const { lang } = useApp()
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  function load() {
    setError('')
    setIndex(0)
    setPicked(null)
    setScore(0)
    setDone(false)
    api.quiz().then(setQuestions).catch((e: Error) => setError(e.message))
  }

  useEffect(() => {
    load()
  }, [])

  const question = questions[index]

  function choose(option: string) {
    if (picked || !question) return
    setPicked(option)
    if (option === question.answer) setScore((value) => value + 1)
  }

  function next() {
    if (index + 1 >= questions.length) {
      setDone(true)
      return
    }
    setIndex((value) => value + 1)
    setPicked(null)
  }

  if (error) return <p className="text-red-300">{error}</p>
  if (!question && !done) return <p className="text-muted">{t(lang, 'loading')}</p>

  if (done) {
    return (
      <div className="arch-frame space-y-4 rounded-[28px] p-6">
        <h1 className="display text-4xl">{t(lang, 'score')}: {score} / {questions.length}</h1>
        <button type="button" onClick={load} className="rounded-full bg-gold px-4 py-2 text-ink">
          {t(lang, 'again')}
        </button>
        <Link to="/library" className="ms-3 text-gold">{t(lang, 'library')}</Link>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <Link to="/library" className="text-sm text-gold">{t(lang, 'library')}</Link>
      <p className="text-sm text-muted">{index + 1} / {questions.length}</p>
      <h1 className="display text-3xl">{t(lang, 'quizPrompt')}</h1>
      <p className="arabic text-5xl text-gold-soft">{question.arabic}</p>
      <p className="text-muted">{question.transliteration}</p>
      <div className="grid gap-2">
        {question.options.map((option) => {
          const selected = picked === option
          const correct = option === question.answer
          const tone = !picked
            ? 'border-line hover:border-gold'
            : correct
              ? 'border-sage bg-panel-2'
              : selected
                ? 'border-red-300'
                : 'border-line opacity-70'
          return (
            <button
              key={option}
              type="button"
              onClick={() => choose(option)}
              className={`arch-frame rounded-2xl border px-4 py-3 text-start ${tone}`}
            >
              {option}
            </button>
          )
        })}
      </div>
      {picked && (
        <div className="space-y-3">
          <p className={picked === question.answer ? 'text-sage' : 'text-red-300'}>
            {picked === question.answer ? t(lang, 'correct') : `${t(lang, 'wrong')} ${question.answer}`}
          </p>
          <button type="button" onClick={next} className="rounded-full bg-gold px-4 py-2 text-ink">
            {t(lang, 'nextQuestion')}
          </button>
        </div>
      )}
    </div>
  )
}
