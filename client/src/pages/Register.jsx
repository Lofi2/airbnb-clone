import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useRegister } from '../hooks/useAuth'
import { errorMessage } from '../lib/api'
import { AuthShell, AuthField, authInputCls } from './Login'

export default function Register() {
  const register = useRegister()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }))
    setErrors((er) => (er[k] ? { ...er, [k]: undefined } : er))
  }

  const validate = () => {
    const next = {}
    if (!form.name.trim()) next.name = 'Name is required'
    if (!form.email.trim()) next.email = 'Email is required'
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address'
    if (!form.password) next.password = 'Password is required'
    else if (form.password.length < 6) next.password = 'Password must be at least 6 characters'
    return next
  }

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    const v = validate()
    setErrors(v)
    if (Object.keys(v).length) {
      document.getElementById(['name', 'email', 'password'].find((k) => v[k]))?.focus()
      return
    }
    try {
      await register.mutateAsync(form)
      navigate('/')
    } catch (err) {
      setError(errorMessage(err, 'Could not create account'))
    }
  }

  return (
    <AuthShell title="Create an account">
      <form onSubmit={submit} noValidate className="space-y-4">
        {error && <p className="text-body-sm text-error">{error}</p>}
        <AuthField label="Name" error={errors.name}>
          <input id="name" value={form.name} onChange={set('name')} className={authInputCls(errors.name)} placeholder="Jane Doe" />
        </AuthField>
        <AuthField label="Email" error={errors.email}>
          <input id="email" type="email" value={form.email} onChange={set('email')} className={authInputCls(errors.email)} placeholder="you@example.com" />
        </AuthField>
        <AuthField label="Password" error={errors.password}>
          <input id="password" type="password" value={form.password} onChange={set('password')} className={authInputCls(errors.password)} placeholder="At least 6 characters" />
        </AuthField>
        <button type="submit" disabled={register.isPending} className="btn-primary w-full">
          {register.isPending ? 'Creating…' : 'Continue'}
        </button>
      </form>
      <p className="mt-4 text-center text-body-sm text-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-ink underline">Log in</Link>
      </p>
    </AuthShell>
  )
}
