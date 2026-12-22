import { Link, useLocation } from 'react-router-dom'
import { InlineText } from './FormattedText'
import './GuestPreview.css'

function GuestActions({ compact = false }) {
  const { pathname, search } = useLocation()
  return (
    <div className="guest-actions">
      <Link className="guest-primary" to="/rejestracja">Załóż konto <span aria-hidden="true">↗</span></Link>
      {!compact && <Link className="guest-secondary" to="/logowanie" state={{ from: pathname + search }}>Zaloguj się</Link>}
    </div>
  )
}

export function GuestBanner({ compact }) {
  if (compact) {
    return (
      <aside className="guest-strip" aria-label="Tryb gościa">
        <p><strong>Tryb gościa</strong> <span>· Przeglądasz kurs bez zapisu postępu.</span></p>
        <Link className="guest-secondary" to="/logowanie">Zaloguj się</Link>
      </aside>
    )
  }

  return (
    <section className="guest-hero" aria-labelledby="guest-heading">
      <div>
        <span className="guest-tag">Tryb gościa</span>
        <h2 id="guest-heading">Wybierz kurs i zacznij naukę</h2>
        <p>Otwórz dowolną lekcję, przejrzyj zadania i zobacz przykładowe pytania z quizu.</p>
      </div>
      <div className="guest-benefits">
        <h3>Z kontem uczysz się dalej</h3>
        <ul>
          <li>Zapisujesz ukończone lekcje</li>
          <li>Zdobywasz punkty w quizach</li>
          <li>Wiesz, co warto powtórzyć</li>
        </ul>
        <GuestActions />
      </div>
    </section>
  )
}

export function QuizPreview({ questions, chapterSlug }) {
  return (
    <section className="guest-quiz" aria-labelledby="guest-quiz-heading">
      <header className="guest-strip guest-quiz__intro">
        <div>
          <h3 id="guest-quiz-heading">Podgląd quizu</h3>
          <p>Na koncie możesz sprawdzać odpowiedzi, zdobywać punkty i zapisywać wyniki.</p>
        </div>
        <GuestActions compact />
      </header>
      {questions.length === 0 ? <p className="hint">Ta lekcja jeszcze nie ma pytań quizowych.</p> : (
        <ol className="guest-questions">
          {questions.map((question, index) => (
            <li key={index} className="guest-question">
              <h3><InlineText text={question.question} chapterSlug={chapterSlug} /></h3>
              {question.code && <pre><code>{question.code}</code></pre>}
              <ul aria-label="Opcje odpowiedzi">
                {Object.entries(question.options).filter(([, option]) => option).map(([letter, option]) => (
                  <li key={letter}><span className="guest-option">{letter}</span><span><InlineText text={option} chapterSlug={chapterSlug} /></span></li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
