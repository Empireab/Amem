import { useMemo } from 'react'

function formatCompletedAt(value) {
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

function ProgressDashboard({ results, isLoading, error }) {
  const summary = useMemo(() => {
    const totalQuestions = results.reduce((total, result) => total + result.total, 0)
    const totalCorrect = results.reduce((total, result) => total + result.score, 0)
    const bySubject = new Map()

    for (const result of results) {
      for (const subject of result.subjects) {
        const current = bySubject.get(subject.subject) ?? { subject: subject.subject, correct: 0, total: 0 }
        current.correct += subject.correct
        current.total += subject.total
        bySubject.set(subject.subject, current)
      }
    }

    const subjects = [...bySubject.values()]
      .map((subject) => ({ ...subject, percentage: Math.round((subject.correct / subject.total) * 100) }))
      .sort((left, right) => right.percentage - left.percentage)

    return {
      totalQuestions,
      totalCorrect,
      average: totalQuestions ? Math.round((totalCorrect / totalQuestions) * 100) : 0,
      strongest: subjects[0],
      needsWork: subjects.at(-1),
      latest: results.at(-1),
      previous: results.at(-2),
      subjects,
    }
  }, [results])

  const chartResults = results.slice(-10)
  const chartPoints = chartResults.map((result, index) => {
    const x = chartResults.length === 1 ? 320 : 26 + (index * 588) / (chartResults.length - 1)
    const y = 148 - (result.percentage * 1.2)
    return `${x},${y}`
  }).join(' ')

  return (
    <section className="personal-progress" id="progress">
      <div className="progress-heading">
        <div><span className="section-overline">YOUR PERSONAL DASHBOARD</span><h2>My progress</h2><p>Every completed practice test contributes to these insights.</p></div>
        <span className="progress-date">{results.length} saved {results.length === 1 ? 'test' : 'tests'}</span>
      </div>
      {error && <p className="progress-error" role="alert">{error}</p>}
      {isLoading ? <div className="progress-empty">Loading your saved results…</div> : error && results.length === 0 ? <div className="progress-empty"><strong>Your saved results could not be loaded.</strong><span>Refresh this page to try again.</span></div> : results.length === 0 ? <div className="progress-empty"><strong>Your score history starts with your first practice test.</strong><span>Complete a test to see your average, subject strengths, and score trends here.</span></div> : <>
        <div className="progress-summary-grid">
          <article className="progress-metric"><span>Tests completed</span><strong>{results.length}</strong><small>{summary.totalCorrect} of {summary.totalQuestions} questions correct</small></article>
          <article className="progress-metric"><span>Overall score</span><strong>{summary.average}%</strong><small>Weighted across all your tests</small></article>
          <article className="progress-metric"><span>Latest result</span><strong>{summary.latest.percentage}%</strong><small>{summary.latest.score} / {summary.latest.total} · {formatCompletedAt(summary.latest.completedAt)}</small></article>
          <article className={`progress-metric ${summary.previous ? (summary.latest.percentage >= summary.previous.percentage ? 'trend-positive' : 'trend-negative') : ''}`}><span>Since your previous test</span><strong>{summary.previous ? `${summary.latest.percentage - summary.previous.percentage > 0 ? '+' : ''}${summary.latest.percentage - summary.previous.percentage} pts` : '—'}</strong><small>{summary.previous ? (summary.latest.percentage > summary.previous.percentage ? 'Your score improved' : summary.latest.percentage < summary.previous.percentage ? 'Your score declined' : 'Your score stayed level') : 'Complete another test to see a trend'}</small></article>
        </div>
        <div className="progress-detail-grid">
          <article className="progress-panel score-history">
            <div className="progress-panel-heading"><div><h3>Score history</h3><p>Your most recent 10 completed tests</p></div><span>0–100%</span></div>
            <svg className="score-chart" viewBox="0 0 640 180" role="img" aria-label={`Score history chart. ${chartResults.map((result) => `${result.percentage} percent`).join(', ')}`}>
              {[28, 58, 88, 118, 148].map((y, index) => <g key={y}><line x1="24" x2="616" y1={y} y2={y} /><text x="0" y={y + 3}>{100 - (index * 25)}%</text></g>)}
              {chartResults.length > 1 && <polyline points={chartPoints} />}
              {chartResults.map((result, index) => {
                const x = chartResults.length === 1 ? 320 : 26 + (index * 588) / (chartResults.length - 1)
                const y = 148 - (result.percentage * 1.2)
                return <circle key={result.id} cx={x} cy={y} r="4" aria-label={`${result.percentage}% on ${formatCompletedAt(result.completedAt)}`} />
              })}
            </svg>
            <div className="score-chart-dates"><span>{chartResults.length ? formatCompletedAt(chartResults[0].completedAt) : ''}</span><span>{chartResults.length > 1 ? formatCompletedAt(chartResults.at(-1).completedAt) : ''}</span></div>
          </article>
          <article className="progress-panel subject-progress">
            <div className="progress-panel-heading"><div><h3>Subject insights</h3><p>Based on all your answered questions</p></div></div>
            <div className="subject-insight strongest-subject"><span>Passed most</span><strong>{summary.strongest?.subject ?? '—'}</strong><small>{summary.strongest ? `${summary.strongest.percentage}% accuracy · ${summary.strongest.correct}/${summary.strongest.total} correct` : 'No subject scores yet'}</small></div>
            <div className="subject-insight needs-work-subject"><span>Failed most</span><strong>{summary.needsWork?.subject ?? '—'}</strong><small>{summary.needsWork ? `${summary.needsWork.percentage}% accuracy · ${summary.needsWork.correct}/${summary.needsWork.total} correct` : 'No subject scores yet'}</small></div>
            <div className="subject-bars">{summary.subjects.map((subject) => <div className="subject-bar-row" key={subject.subject}><span>{subject.subject}</span><div><i style={{ width: `${subject.percentage}%` }} /></div><strong>{subject.percentage}%</strong></div>)}</div>
          </article>
        </div>
        <article className="progress-panel history-list">
          <div className="progress-panel-heading"><div><h3>All practice results</h3><p>Your scores, newest first</p></div></div>
          <div className="history-table">
            {[...results].reverse().map((result) => <div className="history-row" key={result.id}>
              <div><strong>{result.school} practice</strong><span>{formatCompletedAt(result.completedAt)}</span></div>
              <span>{result.score} / {result.total} correct</span>
              <strong className="history-percentage">{result.percentage}%</strong>
            </div>)}
          </div>
        </article>
      </>}
    </section>
  )
}

export default ProgressDashboard
