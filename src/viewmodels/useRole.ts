import { useEffect, useState } from 'react';
import { getMyRole } from '../services/authService';
import { UserRole } from '../models/user';

export function useRole() {
  const [role, setRole] = useState<UserRole | null>(null);

  useEffect(() => {
    getMyRole()
      .then(setRole)
      .catch(() => setRole(null));
  }, []);

  return { role, isStaff: role === 'authority' || role === 'admin' };
}
