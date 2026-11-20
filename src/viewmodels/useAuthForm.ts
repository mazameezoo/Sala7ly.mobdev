import { useState } from 'react';
import { signIn, signUp, sendPasswordReset } from '../services/authService';
import { EMAIL_RE, validateCredentials } from './validation';

export type AuthMode = 'signin' | 'register';

export function useAuthForm(onSuccess: () => void) {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError(null);
    setInfo(null);
  };

  const submit = async () => {
    if (loading) return;
    setInfo(null);
    if (mode === 'register' && name.trim().length < 2) {
      setError('Enter your name (at least 2 characters).');
      return;
    }
    const problem = validateCredentials(email, password);
    if (problem) {
      setError(problem);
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

  const forgotPassword = async () => {
    if (loading) return;
    setInfo(null);
    if (!EMAIL_RE.test(email.trim())) {
      setError('Type your email above, then tap Forgot password.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await sendPasswordReset(email.trim().toLowerCase());
      setInfo('If this email has an account, a reset link is on its way.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not send the reset email.');
    } finally {
      setLoading(false);
    }
  };

  return {
    mode, switchMode,
    name, setName,
    email, setEmail,
    password, setPassword,
    showPassword, toggleShowPassword: () => setShowPassword((v) => !v),
    error, info, submit, forgotPassword, loading,
  };
}
