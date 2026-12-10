
import { useState, type FormEvent } from 'react'

import Modal from '../../components/ui/Modal'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'

import { signIn, signUp } from '../../lib/auth'

import './auth-modal.css'

interface AuthModalProps {
  open: boolean
  onClose: () => void
}

type AuthMode = 'signin' | 'signup'

export default function AuthModal({
  open,
  onClose,
}: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode)
    setError('')
    setSuccess('')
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
      } else {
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

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        mode === 'signin'
          ? 'Welcome back'
          : 'Create your account'
      }
      description={
        mode === 'signin'
          ? 'Sign in to access your research workspace.'
          : 'Create an account to save and organise your research.'
      }
      size="sm"
      className="auth-modal"
    >
      <form
        className="auth-form"
        onSubmit={handleSubmit}
      >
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

        <Input
          label="Password"
          type="password"
          placeholder="Enter your password"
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

        <Button
          type="submit"
          fullWidth
          isLoading={loading}
          disabled={!email.trim() || !password}
        >
          {mode === 'signin' ? 'Sign in' : 'Create account'}
        </Button>

        <div className="auth-form__switch">
          {mode === 'signin' ? (
            <>
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => switchMode('signup')}
              >
                Sign up
              </button>
            </>
          ) : (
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
        </div>
      </form>
    </Modal>
  )
}
