import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth'

export function Header() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  return (
    <header className="header" data-testid="header">
      <Link to="/" className="header__logo" data-testid="header-logo">
        TaskFlow
      </Link>
      <nav className="header__nav">
        {user ? (
          <>
            <span data-testid="header-username">{user.username}</span>
            <button
              className="btn btn--ghost"
              data-testid="logout-button"
              onClick={() => {
                logout()
                navigate('/login')
              }}
            >
              Выйти
            </button>
          </>
        ) : (
          <>
            <Link to="/login" data-testid="nav-login">Вход</Link>
            <Link to="/register" data-testid="nav-register">Регистрация</Link>
          </>
        )}
      </nav>
    </header>
  )
}
