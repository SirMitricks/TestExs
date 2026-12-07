import { useState, type FormEvent } from 'react';
import { API, type User } from './App';

type Props = { onLogin: (user: User) => void; onClose: () => void };

export default function AuthModal({ onLogin, onClose }: Props) {
  const [isRegister, setIsRegister] = useState(false);
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch(`${API}/auth/${isRegister ? 'register' : 'login'}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ login, password }),
    });
    const data = await res.json();

    if (!res.ok) return setError(data.message);
    onLogin({ ...data, password }); // пароль нужен для запросов админа
  };

  const input = 'w-full rounded-lg border border-stone-300 px-3 py-2';

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50" onClick={onClose}>
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="w-80 space-y-3 rounded-2xl bg-white p-6"
      >
        <h2 className="text-xl font-bold">{isRegister ? 'Регистрация' : 'Вход'}</h2>

        <input className={input} placeholder="Логин" value={login} onChange={(e) => setLogin(e.target.value)} required />
        <input
          className={input}
          type="password"
          placeholder="Пароль"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {error && <p className="text-red-600">{error}</p>}

        <button className="w-full rounded-lg bg-orange-700 py-2 text-white">
          {isRegister ? 'Зарегистрироваться' : 'Войти'}
        </button>

        <button type="button" onClick={() => setIsRegister(!isRegister)} className="w-full text-sm text-stone-500">
          {isRegister ? 'Уже есть аккаунт? Войти' : 'Нет аккаунта? Регистрация'}
        </button>
      </form>
    </div>
  );
}
