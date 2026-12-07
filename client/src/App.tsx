import { useCallback } from 'react';
import { Link, Navigate, Route, Routes, useSearchParams } from 'react-router-dom';
import Header from './components/Header';
import AuthModal from './components/AuthModal';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Admin from './pages/Admin';

export default function App() {
  // Окно входа/регистрации управляется параметром ?auth=login|register
  const [params, setParams] = useSearchParams();
  const authMode = params.get('auth');

  const openAuth = (mode: 'login' | 'register') => setParams({ auth: mode });
  const closeAuth = useCallback(() => setParams({}), [setParams]);

  return (
    <>
      <Header onOpenAuth={openAuth} />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute role="admin">
                <Admin />
              </ProtectedRoute>
            }
          />
          <Route
            path="/forbidden"
            element={
              <section>
                <h1>403</h1>
                <p>Эта страница доступна только администратору.</p>
                <Link to="/">На главную</Link>
              </section>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {(authMode === 'login' || authMode === 'register') && (
        <AuthModal key={authMode} initialMode={authMode} onClose={closeAuth} />
      )}
    </>
  );
}
