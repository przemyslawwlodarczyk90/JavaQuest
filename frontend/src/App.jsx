import './App.css'
import { Link, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import ChapterListPage from './pages/ChapterListPage'
import LessonListPage from './pages/LessonListPage'
import LessonDetailPage from './pages/LessonDetailPage'
import CriticalTopicsPage from './pages/CriticalTopicsPage'
import TableOfContentsPage, { trackOfPath } from './pages/TableOfContentsPage'
import ExpiringLessonsPage from './pages/ExpiringLessonsPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ConfirmPage from './pages/ConfirmPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import ErrorBoundary from './components/ErrorBoundary'
import { GuestBanner } from './components/GuestPreview'
import { useAuth } from './useAuth'
import { useProgress } from './useProgress'

const TRACKS = [
  { path: '/', label: 'Java' },
  { path: '/js', label: 'JavaScript' },
  { path: '/react', label: 'React' },
  { path: '/linux', label: 'Linux' },
  { path: '/ocp', label: 'OCP' },
  { path: '/sieci', label: 'Sieci i Cyberbezpieczeństwo' },
]

function TrackSwitcher() {
  const location = useLocation()
  const onToc = location.pathname.startsWith('/spis-tresci')
  const tocTrack = onToc ? new URLSearchParams(location.search).get('tor') ?? 'JAVA' : trackOfPath(location.pathname)
  const activePath = onToc ? null : location.pathname.includes('_ns_') ? '/sieci' : location.pathname.includes('_ocp_') ? '/ocp' : location.pathname.includes('_lx_') ? '/linux' : location.pathname.includes('_react_') ? '/react' : location.pathname.includes('_js_') ? '/js' : TRACKS.find((t) => t.path !== '/' && location.pathname.startsWith(t.path))?.path ?? '/'

  return (
    <nav className="track-switcher">
      <Link to={`/spis-tresci?tor=${tocTrack}`} className={`app-header__toc-button ${onToc ? 'active' : ''}`}>
        <span className="app-header__toc-icon" aria-hidden="true">☰</span> Spis treści
      </Link>
      <span className="track-switcher__divider" aria-hidden="true" />
      {TRACKS.map((t) => (
        <Link key={t.path} to={t.path} className={`track-switcher__button ${activePath === t.path ? 'active' : ''}`}>
          {t.label}
        </Link>
      ))}
    </nav>
  )
}

function RequireAuth() {
  const { user, status } = useAuth()
  const location = useLocation()

  if (status === 'loading') {
    return <p className="hint">Ładowanie…</p>
  }
  if (!user) {
    return <Navigate to="/logowanie" replace state={{ from: location.pathname + location.search }} />
  }
  return <Outlet />
}

function App() {
  const { user, logout, status } = useAuth()
  const location = useLocation()
  const isCourse = TRACKS.some(({ path }) => path === location.pathname) || location.pathname.startsWith('/rozdzial/')
  const { summary } = useProgress()

  return (
    <main className="app">
      <header className="app-header">
        {user && (
          <div className="app-header__user">
            <span className="global-points" title="Ważne punkty ze wszystkich kursów">★ {summary?.points ?? '—'} pkt</span>
            <span>
              {user.firstName} {user.lastName}
            </span>
            <button type="button" className="app-header__logout" onClick={logout}>
              Wyloguj
            </button>
          </div>
        )}
        <Link to="/" className="app-header__link">
          <h1><img src="/favicon.svg" alt="" width="32" height="32" /> JavaQuest</h1>
        </Link>
        {isCourse || user ? <TrackSwitcher /> : null}
        {user && (
          <>
            <Link to="/krytyczne" className="app-header__critical-button">
              Krytyczne
            </Link>
          </>
        )}
      </header>

      {status === 'ready' && !user && isCourse && <GuestBanner compact={location.pathname.startsWith('/rozdzial/')} />}

      <ErrorBoundary>
        <Routes>
          <Route path="/logowanie" element={<LoginPage />} />
          <Route path="/rejestracja" element={<RegisterPage />} />
          <Route path="/potwierdz" element={<ConfirmPage />} />
          <Route path="/zapomniane-haslo" element={<ForgotPasswordPage />} />
          <Route path="/reset-hasla" element={<ResetPasswordPage />} />
          <Route path="/" element={<ChapterListPage track="JAVA" />} />
          <Route path="/js" element={<ChapterListPage track="JAVASCRIPT" />} />
          <Route path="/react" element={<ChapterListPage track="REACT" />} />
          <Route path="/linux" element={<ChapterListPage track="LINUX" />} />
          <Route path="/ocp" element={<ChapterListPage track="OCP" />} />
          <Route path="/sieci" element={<ChapterListPage track="NETWORKING" />} />
          <Route element={<RequireAuth />}>
            <Route path="/krytyczne" element={<CriticalTopicsPage />} />
            <Route path="/powtorki" element={<ExpiringLessonsPage />} />
          </Route>
          <Route path="/spis-tresci" element={<TableOfContentsPage />} />
          <Route path="/rozdzial/:chapterSlug" element={<LessonListPage />} />
          <Route path="/rozdzial/:chapterSlug/:lessonSlug" element={<LessonDetailPage />} />
        </Routes>
      </ErrorBoundary>
    </main>
  )
}

export default App
