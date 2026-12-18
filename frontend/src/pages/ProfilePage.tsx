import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, ApiError } from '../api'
import { useAuth } from '../auth'
import { Alert } from '../components/Alert'
import { Field } from '../components/Field'
import { Modal } from '../components/Modal'
import { hasErrors, validatePassword, validateUsername, type Errors } from '../validation'

export function ProfilePage() {
  const { user } = useAuth()
  if (!user) return null
  return (
    <main className="card" data-testid="profile-page">
      <h1>Профиль</h1>
      <dl className="info" data-testid="profile-info">
        <dt>Email</dt>
        <dd data-testid="profile-email">{user.email}</dd>
        <dt>Логин</dt>
        <dd data-testid="profile-username">{user.username}</dd>
        <dt>Имя</dt>
        <dd data-testid="profile-full-name">{user.full_name ?? '—'}</dd>
        <dt>Дата регистрации</dt>
        <dd data-testid="profile-created-at">{new Date(user.created_at).toLocaleDateString('ru-RU')}</dd>
      </dl>
      <EditProfileForm />
      <ChangePasswordForm />
      <DeleteAccount />
    </main>
  )
}

function EditProfileForm() {
  const { user, setUser } = useAuth()
  const [username, setUsername] = useState(user!.username)
  const [fullName, setFullName] = useState(user!.full_name ?? '')
  const [errors, setErrors] = useState<Errors>({})
  const [success, setSuccess] = useState('')

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setSuccess('')
    const errs = { username: validateUsername(username) }
    setErrors(errs)
    if (hasErrors(errs)) return
    try {
      setUser(await api.updateMe({ username, full_name: fullName }))
      setSuccess('Профиль сохранён')
    } catch (err) {
      if (err instanceof ApiError) setErrors({ _form: err.message, ...err.fieldErrors })
    }
  }

  return (
    <section>
      <h2>Редактировать профиль</h2>
      {success && <Alert kind="success" testId="profile-success">{success}</Alert>}
      {errors._form && !errors.username && <Alert kind="error" testId="profile-error">{errors._form}</Alert>}
      <form onSubmit={onSubmit} noValidate data-testid="profile-form">
        <Field label="Логин" name="username" testId="profile-username-field"
          value={username} onChange={(e) => setUsername(e.target.value)} error={errors.username} />
        <Field label="Имя" name="full_name" testId="profile-full-name-field"
          value={fullName} onChange={(e) => setFullName(e.target.value)} error={errors.full_name} />
        <button type="submit" className="btn" data-testid="profile-save">Сохранить</button>
      </form>
    </section>
  )
}

function ChangePasswordForm() {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [success, setSuccess] = useState('')

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setSuccess('')
    const errs = {
      current_password: current ? undefined : 'Введите текущий пароль',
      new_password: validatePassword(next),
    }
    setErrors(errs)
    if (hasErrors(errs)) return
    try {
      const res = await api.changePassword(current, next)
      setSuccess(res.message)
      setCurrent('')
      setNext('')
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.fieldErrors)
    }
  }

  return (
    <section>
      <h2>Сменить пароль</h2>
      {success && <Alert kind="success" testId="password-success">{success}</Alert>}
      <form onSubmit={onSubmit} noValidate data-testid="password-form">
        <Field label="Текущий пароль" name="current_password" type="password" testId="password-current"
          autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)}
          error={errors.current_password} />
        <Field label="Новый пароль" name="new_password" type="password" testId="password-new"
          autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)}
          error={errors.new_password} />
        <button type="submit" className="btn" data-testid="password-submit">Сменить пароль</button>
      </form>
    </section>
  )
}

function DeleteAccount() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const close = () => {
    setOpen(false)
    setPassword('')
    setError('')
  }

  async function onConfirm(e: FormEvent) {
    e.preventDefault()
    if (!password) return setError('Введите пароль')
    try {
      await api.deleteMe(password)
      logout()
      navigate('/login')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Сервер недоступен')
    }
  }

  return (
    <section>
      <h2>Удаление аккаунта</h2>
      <button className="btn btn--danger" onClick={() => setOpen(true)} data-testid="delete-account-button">
        Удалить аккаунт
      </button>
      {open && (
        <Modal title="Удалить аккаунт?" onClose={close} testId="delete-modal">
          <p>Это действие нельзя отменить. Введите пароль для подтверждения.</p>
          <form onSubmit={onConfirm} noValidate>
            <Field label="Пароль" name="delete_password" type="password" testId="delete-password"
              value={password} onChange={(e) => setPassword(e.target.value)} error={error} autoFocus />
            <div className="modal__actions">
              <button type="button" className="btn btn--ghost" onClick={close} data-testid="delete-cancel">
                Отмена
              </button>
              <button type="submit" className="btn btn--danger" data-testid="delete-confirm">Удалить</button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  )
}
