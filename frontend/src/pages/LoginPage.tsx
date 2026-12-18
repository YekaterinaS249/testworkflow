import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ApiError } from '../api'
import { useAuth } from '../auth'
import { Alert } from '../components/Alert'
import { Field } from '../components/Field'
import { hasErrors, validateEmail, type Errors } from '../validation'

export function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const registered = (location.state as { registered?: boolean } | null)?.registered
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user) return <Navigate to="/profile" replace />

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const errs: Errors = { email: validateEmail(email), password: password ? undefined : 'Введите пароль' }
    setErrors(errs)
    setFormError('')
    if (hasErrors(errs)) return
    setSubmitting(true)
    try {
      await login(email, password)
      navigate('/profile')
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Сервер недоступен')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="card" data-testid="login-page">
      <h1>Вход</h1>
      {registered && (
        <Alert kind="success" testId="register-success">Регистрация прошла успешно. Войдите в аккаунт.</Alert>
      )}
      {formError && <Alert kind="error" testId="login-error">{formError}</Alert>}
      <form onSubmit={onSubmit} noValidate data-testid="login-form">
        <Field label="Email" name="email" type="email" testId="login-email" autoComplete="email"
          value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
        <Field label="Пароль" name="password" type="password" testId="login-password" autoComplete="current-password"
          value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} />
        <button type="submit" className="btn" disabled={submitting} data-testid="login-submit">
          {submitting ? 'Входим…' : 'Войти'}
        </button>
      </form>
      <p>
        Нет аккаунта? <Link to="/register" data-testid="go-to-register">Зарегистрироваться</Link>
      </p>
    </main>
  )
}
