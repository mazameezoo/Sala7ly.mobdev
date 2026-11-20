import { useEffect, useState } from 'react';
import { getMyRole } from '../services/authService';

export function useAdminGuard() {
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    getMyRole()
      .then((role) => setIsAdmin(role === 'admin'))
      .catch(() => setIsAdmin(false))
      .finally(() => setChecking(false));
  }, []);

  return { checking, isAdmin };
}
