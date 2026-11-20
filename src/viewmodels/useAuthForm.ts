import { useState } from 'react';
import { signIn, signUp } from '../services/authService';

export type AuthMode = 'signin' | 'register';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function useAuthForm(onSuccess: () => void) {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError(null);
  };

  const submit = async () => {
    if (loading) return;
    if (mode === 'register' && name.trim().length < 2) {
      setError('Enter your name.');
      return;
    }
    if (!EMAIL_RE.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      if (mode === 'register') {
        await signUp(name.trim(), email.trim().toLowerCase(), password);
      } else {
        await signIn(email.trim().toLowerCase(), password);
      }
      setLoading(false);
      onSuccess();
    } catch (e) {
      setLoading(false);
      setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.');
    }
  };

  return {
    mode, switchMode,
    name, setName,
    email, setEmail,
    password, setPassword,
    showPassword, toggleShowPassword: () => setShowPassword((v) => !v),
    error, submit, loading,
  };
}
