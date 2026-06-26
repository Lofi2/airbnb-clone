import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useLogin } from '../hooks/useAuth'
import { errorMessage } from '../lib/api'

export default function Login() {
  const login = useLogin()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }))
    setErrors((er) => (er[k] ? { ...er, [k]: undefined } : er))
  }

  const validate = () => {
    const next = {}
    if (!form.email.trim()) next.email = 'Email is required'
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address'
    if (!form.password) next.password = 'Password is required'
    return next
  }

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    const v = validate()
    setErrors(v)
    if (Object.keys(v).length) {
      document.getElementById(v.email ? 'email' : 'password')?.focus()
      return
    }
    try {
      await login.mutateAsync(form)
      navigate(location.state?.from || '/')
    } catch (err) {
      setError(errorMessage(err, 'Could not log in'))
    }
  }

  return (
    <AuthShell title="Log in">
      <form onSubmit={submit} noValidate className="space-y-4">
        {error && <p className="text-body-sm text-error">{error}</p>}
        <AuthField label="Email" error={errors.email}>
          <input id="email" type="email" value={form.email} onChange={set('email')} className={authInputCls(errors.email)} placeholder="you@example.com" />
        </AuthField>
        <AuthField label="Password" error={errors.password}>
          <input id="password" type="password" value={form.password} onChange={set('password')} className={authInputCls(errors.password)} placeholder="••••••••" />
        </AuthField>
        <button type="submit" disabled={login.isPending} className="btn-primary w-full">
          {login.isPending ? 'Logging in…' : 'Continue'}
        </button>
      </form>
      <p className="mt-4 text-center text-body-sm text-muted">
        New here?{' '}
        <Link to="/register" className="font-medium text-ink underline">Create an account</Link>
      </p>
    </AuthShell>
  )
}

export function AuthShell({ title, children }) {
  return (
    <div className="mx-auto max-w-md px-6 py-12">
      <div className="rounded-md border border-hairline p-6 shadow-card">
        <h1 className="mb-6 text-display-sm text-ink">{title}</h1>
        {children}
      </div>
    </div>
  )
}

// Shared inline-validation field for the auth forms.
export const authInputCls = (error) => `field-input${error ? ' field-input-error' : ''}`

export function AuthField({ label, error, children }) {
  return (
    <div>
      <label className="field-label">{label}</label>
      {children}
      {error && <p className="mt-1 text-body-sm text-error">{error}</p>}
    </div>
  )
}
