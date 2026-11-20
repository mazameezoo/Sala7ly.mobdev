import { useState } from 'react';
import { signOut } from '../services/authService';

export function useSignOut(onDone: () => void) {
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    if (signingOut) return;
    setSigningOut(true);
    setError(null);
    try {
      await signOut();
      setSigningOut(false);
      onDone();
    } catch (e) {
      setSigningOut(false);
      setError(e instanceof Error ? e.message : 'Could not sign out. Please try again.');
    }
  };

  return { signingOut, error, signOut: run };
}
