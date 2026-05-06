import { Navigate } from 'react-router-dom';
import { useAuth } from '@context/AuthContext';
import { ROUTES } from '@constants/routes';
import type { ReactNode } from 'react';

const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return (
      <Navigate
        to={ROUTES.LOGIN}
        replace
      />
    );
  }
  return <>{children}</>;
};

export default ProtectedRoute;
