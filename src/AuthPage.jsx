import { useState } from 'react'
import { apiRequest } from './api.js'

function AuthPage({ mode, onNavigate, onAuthenticated }) {
  const [fields, setFields] = useState({ username: '', email: '', identifier: '', password: '' })
  const [error, setError] = useState('')
  const [errorStatus, setErrorStatus] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const isSignup = mode === 'signup'

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setErrorStatus(null)
    setIsSubmitting(true)

    try {
      const response = await apiRequest(`/auth/${mode}`, {
        method: 'POST',
        body: JSON.stringify(isSignup
          ? { username: fields.username, email: fields.email, password: fields.password }
          : { identifier: fields.identifier, password: fields.password }),
      })
      onAuthenticated(response.user)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'We could not complete your request.')
      setErrorStatus(requestError.status ?? null)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <header className="auth-page-header">
        <button className="auth-brand" onClick={() => onNavigate('/')} aria-label="AmeyConcept home">
          <span className="auth-brand-mark">✦</span>
          <span>AmeyConcept<span className="brand-dot">.</span></span>
        </button>
        <span>{isSignup ? 'Already have an account?' : 'New to AmeyConcept?'} <button className="auth-header-link" onClick={() => onNavigate(isSignup ? '/login' : '/signup')}>{isSignup ? 'Sign in' : 'Create account'}</button></span>
      </header>
      <div className="auth-page-layout">
        <section className="auth-story">
          <span className="auth-story-label">YOUR NEXT CHAPTER STARTS HERE</span>
          <h1>{isSignup ? 'Make every practice count.' : 'Welcome back to your journey.'}</h1>
          <p>{isSignup ? 'Create your account to save every score, follow your progress, and build a smarter exam routine.' : 'Sign in to pick up where you left off and see how far your preparation has taken you.'}</p>
          <div className="auth-benefits">
            <span><i>✓</i> Personal score history and subject insights</span>
            <span><i>✓</i> Practice tests built for your exam goals</span>
            <span><i>✓</i> Your account and results available when you sign in</span>
          </div>
        </section>
        <section className="auth-card" aria-labelledby="auth-page-title">
          <div className="auth-card-icon">✳</div>
          <span className="section-overline">{isSignup ? 'START PREPARING' : 'CONTINUE PREPARING'}</span>
          <h2 id="auth-page-title">{isSignup ? 'Create your account' : 'Sign in'}</h2>
          <p className="auth-card-intro">{isSignup ? 'A few details and you’re ready to practice.' : 'Use your email address or username.'}</p>
          <form className="auth-form" onSubmit={handleSubmit}>
            {isSignup ? <>
              <label>Username<input autoComplete="username" required minLength="3" maxLength="30" pattern="[A-Za-z0-9_]+" value={fields.username} onChange={(event) => setFields({ ...fields, username: event.target.value })} placeholder="Choose a username" /><small className="auth-field-hint">3–30 characters; letters, numbers, and underscores only.</small></label>
              <label>Email address<input type="email" autoComplete="email" required value={fields.email} onChange={(event) => setFields({ ...fields, email: event.target.value })} placeholder="you@example.com" /></label>
            </> : <label>Email or username<input autoComplete="username" required value={fields.identifier} onChange={(event) => setFields({ ...fields, identifier: event.target.value })} placeholder="Email or username" /></label>}
            <label>Password<input type="password" autoComplete={isSignup ? 'new-password' : 'current-password'} required minLength={isSignup ? 8 : undefined} value={fields.password} onChange={(event) => setFields({ ...fields, password: event.target.value })} placeholder={isSignup ? 'At least 8 characters' : 'Your password'} />{isSignup && <small className="auth-field-hint">Use at least 8 characters.</small>}</label>
            {error && <p className="auth-error" role="alert">{error}</p>}
            {isSignup && errorStatus === 409 && <button className="auth-conflict-action" type="button" onClick={() => onNavigate('/login')}>Already registered? Sign in instead</button>}
            <button className="primary-button auth-submit" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Please wait…' : isSignup ? 'Create account' : 'Sign in'} <span aria-hidden="true">→</span></button>
          </form>
          <p className="auth-switch">{isSignup ? 'Already registered?' : 'Need an account?'} <button onClick={() => onNavigate(isSignup ? '/login' : '/signup')}>{isSignup ? 'Sign in' : 'Sign up'}</button></p>
        </section>
      </div>
      <footer className="auth-page-footer">AmeyConcept CBT <i /> Built for your next big thing</footer>
    </main>
  )
}

export default AuthPage
