import { useEffect, useState, type ReactNode } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import AuthModal from './AuthModal';
import Admin from './Admin';

export const API = 'http://localhost:5000/api';

export type User = { id: number; login: string; role: 'user' | 'admin'; password: string };
export type Product = { id: number; name: string; price: number };

// Карточка товара
export function ProductCard({ product, onDelete }: { product: Product; onDelete?: () => void }) {
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-4">
      <h3 className="font-semibold">{product.name}</h3>
      <p className="text-lg">{product.price} ₽</p>
      <p className="text-xs text-stone-500">id: {product.id}</p>
      {onDelete && (
        <button onClick={onDelete} className="mt-2 w-full rounded-lg bg-red-600 py-1 text-white">
          Удалить
        </button>
      )}
    </div>
  );
}

// Защищённый маршрут: пускает только админа
function ProtectedRoute({ user, children }: { user: User | null; children: ReactNode }) {
  if (!user) return <Navigate to="/" />;
  if (user.role !== 'admin') return <p>Доступ только для администратора</p>;
  return <>{children}</>;
}

// Главная страница: каталог, доступен всем
function Home() {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    fetch(`${API}/products`)
      .then((r) => r.json())
      .then((data) => Array.isArray(data) && setProducts(data));
  }, []);

  return (
    <>
      <h1 className="mb-4 text-3xl font-bold">Каталог</h1>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </>
  );
}

export default function App() {
  // Пользователь хранится в localStorage, чтобы вход не пропадал после перезагрузки
  const [user, setUser] = useState<User | null>(() => JSON.parse(localStorage.getItem('user') || 'null'));
  const [showAuth, setShowAuth] = useState(false);

  const login = (u: User) => {
    setUser(u);
    localStorage.setItem('user', JSON.stringify(u));
    setShowAuth(false);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  return (
    <>
      <header className="flex items-center gap-4 border-b border-stone-200 bg-white px-6 py-3">
        <Link to="/" className="text-xl font-bold text-orange-700">TestExs</Link>
        <Link to="/">Каталог</Link>
        {user?.role === 'admin' && <Link to="/admin">Админ-панель</Link>}

        <div className="ml-auto flex items-center gap-2">
          {user ? (
            <>
              <span className="text-stone-500">{user.login}</span>
              <button onClick={logout} className="rounded-lg border px-3 py-1">Выйти</button>
            </>
          ) : (
            <button onClick={() => setShowAuth(true)} className="rounded-lg bg-orange-700 px-3 py-1 text-white">
              Войти
            </button>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-5xl p-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute user={user}>
                <Admin user={user!} />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>

      {showAuth && <AuthModal onLogin={login} onClose={() => setShowAuth(false)} />}
    </>
  );
}
