import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';

interface Props {
  onOpenAuth: (mode: 'login' | 'register') => void;
}

export default function Header({ onOpenAuth }: Props) {
  const { user, logout } = useAuth();

  return (
    <header className="header">
      <Link to="/" className="logo">TestExs</Link>
      <nav className="nav">
        <Link to="/">Каталог</Link>
        {user?.role === 'admin' && <Link to="/admin">Админ-панель</Link>}
      </nav>
      <div className="header-actions">
        {user ? (
          <>
            <span className="muted">
              {user.login} {user.role === 'admin' && <span className="badge">admin</span>}
            </span>
            <button className="btn" onClick={logout}>Выйти</button>
          </>
        ) : (
          <>
            <button className="btn" onClick={() => onOpenAuth('login')}>Войти</button>
            <button className="btn btn-primary" onClick={() => onOpenAuth('register')}>Регистрация</button>
          </>
        )}
      </div>
    </header>
  );
}
