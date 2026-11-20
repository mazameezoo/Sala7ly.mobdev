import { useEffect, useState } from 'react';
import { getCurrentUserId } from '../services/authService';

export function useSession() {
  const [checking, setChecking] = useState(true);
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    getCurrentUserId().then((id) => {
      setSignedIn(id !== null);
      setChecking(false);
    });
  }, []);

  return { checking, signedIn };
}
