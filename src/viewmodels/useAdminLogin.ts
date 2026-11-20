import { useState } from 'react';
import { signInAsAdmin } from '../services/authService';
import { validateCredentials } from './validation';

export function useAdminLogin(onSuccess: () => void) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (loading) return;
    const problem = validateCredentials(email, password);
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await signInAsAdmin(email.trim().toLowerCase(), password);
      setLoading(false);
      onSuccess();
    } catch (e) {
      setLoading(false);
      setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.');
    }
  };

  return { email, setEmail, password, setPassword, error, loading, submit };
}
