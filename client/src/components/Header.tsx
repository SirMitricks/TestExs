import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';

interface Props {
  onOpenAuth: (mode: 'login' | 'register') => void;
}

export default function Header({ onOpenAuth }: Props) {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-10 border-b border-stone-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-5 py-3">
        <Link to="/" className="text-xl font-bold text-accent">TestExs</Link>

        <nav className="flex flex-1 gap-4 text-stone-500">
          <Link to="/" className="hover:text-stone-900">Каталог</Link>
          {user?.role === 'admin' && (
            <Link to="/admin" className="hover:text-stone-900">Админ-панель</Link>
          )}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <span className="text-sm text-stone-500">
                {user.login}
                {user.role === 'admin' && (
                  <span className="ml-1 rounded bg-accent px-1.5 py-0.5 text-xs text-white">admin</span>
                )}
              </span>
              <button
                onClick={logout}
                className="rounded-lg border border-stone-200 px-3 py-1.5 hover:border-stone-400"
              >
                Выйти
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => onOpenAuth('login')}
                className="rounded-lg border border-stone-200 px-3 py-1.5 hover:border-stone-400"
              >
                Войти
              </button>
              <button
                onClick={() => onOpenAuth('register')}
                className="rounded-lg bg-accent px-3 py-1.5 text-white hover:bg-accent-dark"
              >
                Регистрация
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
