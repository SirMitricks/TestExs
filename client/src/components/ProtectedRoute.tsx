import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import type { Role } from '../types';

interface Props {
  children: ReactNode;
  role?: Role;
}

// Пускает только авторизованных (и, если указано, с нужной ролью).
// Это защита интерфейса; настоящая проверка прав — на сервере.
export default function ProtectedRoute({ children, role }: Props) {
  const { user } = useAuth();

  if (!user) return <Navigate to="/?auth=login" replace />;
  if (role && user.role !== role) return <Navigate to="/forbidden" replace />;

  return <>{children}</>;
}
