import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export const useAuthGuard = (redirectTo = '/') => {
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      console.warn('User not authenticated');
    }
  }, [isAuthenticated]);

  return { isAuthenticated };
};
