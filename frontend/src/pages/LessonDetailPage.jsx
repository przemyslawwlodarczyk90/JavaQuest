import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getExercises, getQuizPreview, getQuizStatus, getTheory, getLessons } from '../api'
import { useAuth } from '../useAuth'
import { QuizPreview } from '../components/GuestPreview'
import { useProgress } from '../useProgress'
import TheoryView from '../components/TheoryView'
import ExercisesView from '../components/ExercisesView'
import QuizView from '../components/QuizView'
import MasteryStars from '../components/MasteryStars'
import LessonMaterials from '../components/LessonMaterials'

const TABS = [
  { key: 'theory', label: 'Teoria', loader: getTheory },
  { key: 'exercises', label: 'Zadania', loader: getExercises },
  { key: 'quiz', label: 'Quiz', loader: getQuizStatus },
]

export default function LessonDetailPage() {
  const { user, status: authStatus } = useAuth()
  const isMember = Boolean(user)
  const { chapterSlug, lessonSlug } = useParams()
  const { isCompleted, setLessonCompleted, masteryOf } = useProgress()
  const mastery = masteryOf(chapterSlug, lessonSlug)
  const [activeTab, setActiveTab] = useState('theory')
  const [status, setStatus] = useState('loading')
  const [data, setData] = useState([])
  const [loadedAsMember, setLoadedAsMember] = useState(false)
  const [error, setError] = useState('')
  const [lessons, setLessons] = useState([])
  useEffect(() => {
    let cancelled = false
    setLessons([])
    getLessons(chapterSlug).then(list => { if (!cancelled) setLessons(list) }).catch(() => {})
    return () => { cancelled = true }
  }, [chapterSlug])
  const position = lessons.findIndex(lesson => lesson.slug === lessonSlug)
  const currentLesson = lessons[position]

  useEffect(() => {
    // Uwaga: bez flagi "cancelled" szybkie przelaczenie zakladki (np. klik
    // w Quiz zanim fetch Teorii zdazyl sie skonczyc) powodowalo, ze
    // PozNIEJ rozwiazujacy sie, JUZ NIEAKTUALNY fetch nadpisywal "data"
    // ksztaltem z INNEJ zakladki (np. bloki teorii zamiast pytan quizu) -
    // QuizView probowal wtedy zrobic Object.entries(question.options) na
    // obiekcie bez pola "options" i caly komponent sie wywalal (brak
    // Error Boundary w aplikacji = pusta biala strona, blad tylko w konsoli).
    let cancelled = false
    setStatus('loading')
    if (authStatus === 'loading') return undefined
    const tab = TABS.find((t) => t.key === activeTab)
    const loader = activeTab === 'quiz' && !isMember ? getQuizPreview : tab.loader
    loader(chapterSlug, lessonSlug)
      .then((result) => {
        if (cancelled) return
        setLoadedAsMember(isMember)
        setData(result)
        setStatus('ok')
      })
      .catch((err) => {
        if (cancelled) return
        setLoadedAsMember(isMember)
        setError(err.message)
        setStatus('error')
      })
    return () => {
      cancelled = true
    }
  }, [chapterSlug, lessonSlug, activeTab, authStatus, isMember])
  const visibleStatus = loadedAsMember === isMember ? status : 'loading'

  return (
    <div className="lesson-detail">
      <Link to={`/rozdzial/${chapterSlug}`} className="back-link">
        &larr; Lista lekcji
      </Link>
      <h2 className="lesson-detail__title">
        {currentLesson?.title ?? lessonSlug} {isMember && <MasteryStars stars={mastery.stars} reviewSuggested={mastery.reviewSuggested} />}
      </h2>

      {isMember && <label className="lesson-complete">
        <input
          type="checkbox"
          checked={isCompleted(chapterSlug, lessonSlug)}
          onChange={(event) => setLessonCompleted(chapterSlug, lessonSlug, event.target.checked)}
        />
        Zrobiłem tę lekcję
      </label>}

      <nav className="lesson-detail__tabs">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={activeTab === tab.key ? 'active' : ''}
            aria-pressed={activeTab === tab.key}
            onClick={() => {
              if (activeTab === tab.key) return
              // setStatus('loading') TU (nie tylko wewnatrz useEffect ponizej) jest
              // KLUCZOWE: React commituje ten re-render OD RAZU po kliknieciu, ZANIM
              // efekt zdazy w ogole wystartowac (efekty odpalaja sie PO namalowaniu).
              // Bez tego, przez JEDNA klatke renderu "activeTab" byl juz nowy (np.
              // 'quiz'), ale "status"/"data" byly WCIAZ stare (np. 'ok' + bloki
              // teorii z poprzedniej zakladki) - QuizView dostawal dane w zlym
              // ksztalcie i wywalal sie na Object.entries(question.options).
              // Wywolane w TYM SAMYM handlerze co setActiveTab, React batchuje obie
              // aktualizacje w JEDEN render, wiec "status" i "activeTab" zmieniaja
              // sie RAZEM, nigdy osobno.
              setStatus('loading')
              setActiveTab(tab.key)
            }}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <div className="lesson-detail__content">
        {visibleStatus === 'loading' && <p className="hint">Wczytywanie...</p>}
        {visibleStatus === 'error' && <p className="error">Błąd: {error}</p>}
        {visibleStatus === 'ok' && activeTab === 'theory' && <TheoryView blocks={data} />}
        {visibleStatus === 'ok' && activeTab === 'exercises' && <ExercisesView key={`${chapterSlug}/${lessonSlug}`} exercises={data} openQuestions={chapterSlug.startsWith('_ocp_')} />}
        {visibleStatus === 'ok' && activeTab === 'quiz' && (isMember
          ? <QuizView key={`${chapterSlug}/${lessonSlug}`} chapterSlug={chapterSlug} lessonSlug={lessonSlug} status={data} />
          : <QuizPreview questions={data} chapterSlug={chapterSlug} />
        )}
      </div>
      <nav className="lesson-navigation" aria-label="Nawigacja lekcji">
        {position > 0 ? <Link to={`/rozdzial/${chapterSlug}/${lessons[position - 1].slug}`}>← Poprzednia lekcja</Link> : <span />}
        {position >= 0 && position < lessons.length - 1 && <Link to={`/rozdzial/${chapterSlug}/${lessons[position + 1].slug}`}>Następna lekcja →</Link>}
      </nav>
      {isMember && <LessonMaterials key={`${chapterSlug}/${lessonSlug}`} chapter={chapterSlug} lesson={lessonSlug} />}
    </div>
  )
}
