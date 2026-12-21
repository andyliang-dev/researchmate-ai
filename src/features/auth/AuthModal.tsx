import { useEffect, useState, type FormEvent } from 'react'

import Modal from '../../components/ui/Modal'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'

import {
  signIn,
  signUp,
  resetPassword,
  updatePassword,
} from '../../lib/auth'

import { supabase } from '../../lib/supabase'

import './auth-modal.css'

interface AuthModalProps {
  open: boolean
  onClose: () => void
}

type AuthMode = 'signin' | 'signup' | 'forgot' | 'reset'

export default function AuthModal({
  open,
  onClose,
}: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Detect when the user arrives through a password recovery link.
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setMode('reset')
        setPassword('')
        setConfirmPassword('')
        setError('')
        setSuccess('')
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode)
    setError('')
    setSuccess('')
    setPassword('')
    setConfirmPassword('')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setError('')
    setSuccess('')
    setLoading(true)

    try {
      if (mode === 'signin') {
        const { error } = await signIn(email, password)

        if (error) throw error

        onClose()
      }

      if (mode === 'signup') {
        const { data, error } = await signUp(email, password)

        if (error) throw error

        if (data.session) {
          onClose()
        } else {
          setSuccess(
            'Account created! Please check your email for a confirmation link before signing in.',
          )
        }
      }

      if (mode === 'forgot') {
        const { error } = await resetPassword(email)

        if (error) throw error

        setSuccess(
          'If an account exists with this email, a password reset link will be sent shortly. Please check your inbox.',
        )
      }

      if (mode === 'reset') {
        if (password.length < 6) {
          throw new Error('Your password must be at least 6 characters.')
        }

        if (password !== confirmPassword) {
          throw new Error('Your passwords do not match.')
        }

        const { error } = await updatePassword(password)

        if (error) throw error

        setSuccess('Your password has been updated successfully.')

        window.history.replaceState(
          {},
          document.title,
          window.location.pathname,
        )

        setTimeout(() => {
          switchMode('signin')
          onClose()
        }, 1500)
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  const title = {
    signin: 'Welcome back',
    signup: 'Create your account',
    forgot: 'Reset your password',
    reset: 'Choose a new password',
  }[mode]

  const description = {
    signin: 'Sign in to access your research workspace.',
    signup: 'Create an account to save and organise your research.',
    forgot: 'Enter your email address and we will send you a password reset link.',
    reset: 'Choose a new password for your ResearchMate account.',
  }[mode]

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      size="sm"
      className="auth-modal"
    >
      <form
        className="auth-form"
        onSubmit={handleSubmit}
      >
        {mode !== 'reset' && (
          <Input
            label="Email address"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            disabled={loading}
          />
        )}

        {(mode === 'signin' || mode === 'signup' || mode === 'reset') && (
          <Input
            label={mode === 'reset' ? 'New password' : 'Password'}
            type="password"
            placeholder={
              mode === 'reset'
                ? 'Enter your new password'
                : 'Enter your password'
            }
            autoComplete={
              mode === 'signin'
                ? 'current-password'
                : 'new-password'
            }
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            disabled={loading}
          />
        )}

        {mode === 'reset' && (
          <Input
            label="Confirm new password"
            type="password"
            placeholder="Enter your new password again"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            required
            disabled={loading}
          />
        )}

        {error && (
          <div className="auth-message auth-message--error" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="auth-message auth-message--success" role="status">
            {success}
          </div>
        )}

        {mode === 'signin' && (
          <div className="auth-form__forgot">
            <button
              type="button"
              onClick={() => switchMode('forgot')}
            >
              Forgot password?
            </button>
          </div>
        )}

        <Button
          type="submit"
          fullWidth
          isLoading={loading}
          disabled={
            loading ||
            (mode === 'reset'
              ? !password || !confirmPassword
              : !email.trim() ||
                ((mode === 'signin' || mode === 'signup') && !password))
          }
        >
          {{
            signin: 'Sign in',
            signup: 'Create account',
            forgot: 'Send reset link',
            reset: 'Update password',
          }[mode]}
        </Button>

        <div className="auth-form__switch">
          {mode === 'signin' && (
            <>
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => switchMode('signup')}
              >
                Sign up
              </button>
            </>
          )}

          {mode === 'signup' && (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => switchMode('signin')}
              >
                Sign in
              </button>
            </>
          )}

          {mode === 'forgot' && (
            <button
              type="button"
              onClick={() => switchMode('signin')}
            >
              Back to sign in
            </button>
          )}

          {mode === 'reset' && (
            <button
              type="button"
              onClick={() => switchMode('signin')}
            >
              Back to sign in
            </button>
          )}
        </div>
      </form>
    </Modal>
  )
}