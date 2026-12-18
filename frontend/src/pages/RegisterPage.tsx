import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { api, ApiError } from '../api'
import { useAuth } from '../auth'
import { Alert } from '../components/Alert'
import { Field } from '../components/Field'
import { hasErrors, validateEmail, validatePassword, validateUsername, type Errors } from '../validation'

const EMPTY = { email: '', username: '', full_name: '', password: '', confirm_password: '' }

export function RegisterPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState(EMPTY)
  const [agree, setAgree] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user) return <Navigate to="/profile" replace />

  const set = (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  function validate(): Errors {
    return {
      email: validateEmail(form.email),
      username: validateUsername(form.username),
      full_name: form.full_name.length > 100 ? 'Имя должно быть не длиннее 100 символов' : undefined,
      password: validatePassword(form.password),
      confirm_password: !form.confirm_password
        ? 'Повторите пароль'
        : form.confirm_password !== form.password ? 'Пароли не совпадают' : undefined,
      agree: agree ? undefined : 'Необходимо согласиться с правилами',
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const errs = validate()
    setErrors(errs)
    setFormError('')
    if (hasErrors(errs)) return
    setSubmitting(true)
    try {
      await api.register({ ...form, full_name: form.full_name || undefined })
      navigate('/login', { state: { registered: true } })
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.fieldErrors)
        if (!Object.keys(err.fieldErrors).length) setFormError(err.message)
      } else {
        setFormError('Сервер недоступен')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="card" data-testid="register-page">
      <h1>Регистрация</h1>
      {formError && <Alert kind="error" testId="register-error">{formError}</Alert>}
      <form onSubmit={onSubmit} noValidate data-testid="register-form">
        <Field label="Email" name="email" type="email" testId="register-email" autoComplete="email"
          value={form.email} onChange={set('email')} error={errors.email} />
        <Field label="Логин" name="username" testId="register-username" autoComplete="username"
          value={form.username} onChange={set('username')} error={errors.username} />
        <Field label="Имя (необязательно)" name="full_name" testId="register-full-name"
          value={form.full_name} onChange={set('full_name')} error={errors.full_name} />
        <Field label="Пароль" name="password" type="password" testId="register-password" autoComplete="new-password"
          value={form.password} onChange={set('password')} error={errors.password} />
        <Field label="Повторите пароль" name="confirm_password" type="password" testId="register-confirm-password"
          autoComplete="new-password" value={form.confirm_password} onChange={set('confirm_password')}
          error={errors.confirm_password} />
        <div className="field">
          <label className="checkbox">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)}
              data-testid="register-agree-checkbox" />
            Я принимаю правила сервиса
          </label>
          {errors.agree && <p className="field__error" role="alert" data-testid="register-agree-error">{errors.agree}</p>}
        </div>
        <button type="submit" className="btn" disabled={submitting} data-testid="register-submit">
          {submitting ? 'Создаём…' : 'Зарегистрироваться'}
        </button>
      </form>
      <p>
        Уже есть аккаунт? <Link to="/login" data-testid="go-to-login">Войти</Link>
      </p>
    </main>
  )
}
