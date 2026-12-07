import { useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '../AuthContext';

type Mode = 'login' | 'register';

interface Props {
  initialMode: Mode;
  onClose: () => void;
}

export default function AuthModal({ initialMode, onClose }: Props) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [form, setForm] = useState({ login: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Закрытие по Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const switchMode = (m: Mode) => {
    setMode(m);
    setError('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') await login(form.login, form.password);
      else await register(form.login, form.password);
      onClose();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Закрыть">×</button>

        <div className="tabs">
          <button className={mode === 'login' ? 'tab active' : 'tab'} onClick={() => switchMode('login')}>
            Вход
          </button>
          <button className={mode === 'register' ? 'tab active' : 'tab'} onClick={() => switchMode('register')}>
            Регистрация
          </button>
        </div>

        <form onSubmit={handleSubmit} className="form">
          <label>
            Логин
            <input
              value={form.login}
              onChange={(e) => setForm({ ...form, login: e.target.value })}
              autoFocus
              required
            />
          </label>
          <label>
            Пароль
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </label>

          {error && <p className="error">{error}</p>}

          <button className="btn btn-primary" disabled={loading}>
            {loading ? 'Подождите…' : mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
          </button>
        </form>
      </div>
    </div>
  );
}
