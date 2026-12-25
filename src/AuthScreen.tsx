import { useState, type FormEvent } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'

type AuthMode = 'sign-in' | 'sign-up' | 'reset-password' | 'update-password'

export default function AuthScreen({ client, onClose, initialError = '', recoveryMode = false, onPasswordUpdated }: { client: SupabaseClient | null; onClose?: () => void; initialError?: string; recoveryMode?: boolean; onPasswordUpdated?: () => void }) {
  const [selectedMode, setSelectedMode] = useState<AuthMode>('sign-in')
  const mode = recoveryMode ? 'update-password' : selectedMode
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState(initialError)
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')
    setErrorMessage('')

    if (!client) {
      setErrorMessage('Supabase is not configured. Add the project URL and anon key to .env.local, then restart the website.')
      return
    }

    setBusy(true)
    try {
      if (mode === 'reset-password') {
        const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin })
        if (error) throw error
        setMessage('Password reset instructions are on their way to your email.')
      } else if (mode === 'update-password') {
        const { error } = await client.auth.updateUser({ password })
        if (error) throw error
        onPasswordUpdated?.()
      } else if (mode === 'sign-up') {
        const { data, error } = await client.auth.signUp({
          email,
          password,
          options: { data: { full_name: name.trim() } },
        })
        if (error) throw error
        if (!data.session) setMessage('Check your email to confirm your new account.')
      } else {
        const { error } = await client.auth.signInWithPassword({ email, password })
        if (error) throw error
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Authentication failed. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const heading = mode === 'sign-up' ? 'Create your account' : mode === 'reset-password' ? 'Reset your password' : mode === 'update-password' ? 'Choose a new password' : 'Welcome back'

  return (
    <main className="auth-page">
      <section className="auth-story">
        <img src="/images/market-produce.jpg" alt="" />
        <div className="auth-story-shade" />
        <a className="auth-brand" href="#" onClick={(event) => event.preventDefault()}>
          <span className="brand-mark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M20 4c-9 0-15 3-15 10a6 6 0 0 0 6 6c7 0 10-7 9-16ZM5 19c3-4 6-6 11-9" /></svg></span>
          <span>pantry<span className="brand-dot">.</span></span>
        </a>
        <div className="auth-story-copy"><span>GOOD FOOD STARTS HERE</span><h2>A little more joy<br />in every meal.</h2><p>Your kitchen, your rhythm. We’ll help you make the most of it.</p></div>
      </section>
      <section className="auth-form-side">
        <div className="auth-form-wrap">
          {onClose && <button className="auth-close" onClick={onClose}>Back to preview</button>}
          <span className="eyebrow">{mode === 'sign-up' ? 'JOIN THE TABLE' : 'YOUR KITCHEN AWAITS'}</span>
          <h1>{heading}</h1>
          <p className="auth-description">{mode === 'sign-up' ? 'Create an account to keep your kitchen in sync.' : mode === 'reset-password' ? 'Enter your email and we’ll send you a reset link.' : mode === 'update-password' ? 'Choose a new password for your PantryMate account.' : 'Sign in to pick up right where you left off.'}</p>

          {!client && <div className="auth-config-note"><strong>Connect Supabase to enable accounts</strong><span>Copy .env.example to .env.local, add your Supabase project URL and anon key, then restart the dev server.</span></div>}
          {errorMessage && <div className="auth-alert auth-error" role="alert">{errorMessage}</div>}
          {message && <div className="auth-alert auth-success" role="status">{message}</div>}

          <form className="auth-form" onSubmit={submit}>
            {mode === 'sign-up' && <label className="form-field"><span>Your name</span><input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} required placeholder="Jamie Morgan" /></label>}
            <label className="form-field"><span>Email address</span><input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="you@example.com" /></label>
            {mode !== 'reset-password' && <label className="form-field"><span>{mode === 'update-password' ? 'New password' : 'Password'}</span><input type="password" autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'} minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} required placeholder="At least 8 characters" /></label>}
            {mode === 'sign-in' && <button type="button" className="auth-forgot" onClick={() => { setSelectedMode('reset-password'); setErrorMessage(''); setMessage('') }}>Forgot password?</button>}
            <button type="submit" className="button button-primary auth-submit" disabled={busy || !client}>{busy ? 'Please wait…' : mode === 'sign-up' ? 'Create account' : mode === 'reset-password' ? 'Send reset link' : mode === 'update-password' ? 'Save new password' : 'Sign in'}</button>
          </form>

          {client && (mode === 'sign-in' || mode === 'sign-up') && <p className="auth-mode-switch">{mode === 'sign-up' ? 'Already have an account?' : 'New to PantryMate?'} <button onClick={() => { setSelectedMode(mode === 'sign-up' ? 'sign-in' : 'sign-up'); setErrorMessage(''); setMessage('') }}>{mode === 'sign-up' ? 'Sign in' : 'Create an account'}</button></p>}
          {(mode === 'reset-password' || mode === 'update-password') && !recoveryMode && <button className="auth-back-link" onClick={() => { setSelectedMode('sign-in'); setErrorMessage(''); setMessage('') }}>Back to sign in</button>}
          <p className="auth-footnote">Your pantry data stays in this browser for now. Cloud sync will need a connected backend.</p>
        </div>
      </section>
    </main>
  )
}
