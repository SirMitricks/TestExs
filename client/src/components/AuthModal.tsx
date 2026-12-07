import { useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '../AuthContext';

type Mode = 'login' | 'register';

interface Props {
  initialMode: Mode;
  onClose: () => void;
}

const inputClass =
  'mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 outline-none focus:border-accent focus:ring-2 focus:ring-accent-light';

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

  const tabClass = (m: Mode) =>
    `flex-1 rounded-md py-2 ${mode === m ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500'}`;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/45 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
      >
        <button
          onClick={onClose}
          aria-label="Закрыть"
          className="absolute right-3 top-2 text-2xl text-stone-400 hover:text-stone-700"
        >
          ×
        </button>

        <div className="mb-5 flex gap-1 rounded-lg bg-stone-100 p-1">
          <button className={tabClass('login')} onClick={() => switchMode('login')}>Вход</button>
          <button className={tabClass('register')} onClick={() => switchMode('register')}>Регистрация</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <label className="block text-sm text-stone-600">
            Логин
            <input
              className={inputClass}
              value={form.login}
              onChange={(e) => setForm({ ...form, login: e.target.value })}
              autoFocus
              required
            />
          </label>
          <label className="block text-sm text-stone-600">
            Пароль
            <input
              type="password"
              className={inputClass}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </label>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            disabled={loading}
            className="w-full rounded-lg bg-accent py-2 text-white hover:bg-accent-dark disabled:opacity-60"
          >
            {loading ? 'Подождите…' : mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
          </button>
        </form>
      </div>
    </div>
  );
}
