import { supabase } from './supabase';
import { dbError } from './helpers';
import { UserRole } from '../models/user';

type AuthProblem = { message?: string; code?: string };

export function toFriendlyAuthError(problem: AuthProblem): Error {
  const code = problem.code ?? '';
  const text = (problem.message ?? '').toLowerCase();
  if (code === 'invalid_credentials' || text.includes('invalid login')) {
    return new Error('Wrong email or password.');
  }
  if (code === 'user_already_exists' || text.includes('already registered')) {
    return new Error('This email is already used. Try signing in.');
  }
  if (code === 'email_address_invalid') {
    return new Error('This email address is not accepted. Try another one.');
  }
  if (code === 'over_request_rate_limit' || text.includes('rate limit')) {
    return new Error('Too many tries. Wait a minute and try again.');
  }
  if (text.includes('network') || text.includes('fetch')) {
    return new Error('No internet connection. Check your network and try again.');
  }
  return new Error('Something went wrong. Please try again.');
}

export async function signUp(name: string, email: string, password: string): Promise<void> {
  try {
    const { error } = await supabase.auth.signUp({ email, password, options: { data: { name } } });
    if (error) throw error;
  } catch (e) {
    throw toFriendlyAuthError(e as AuthProblem);
  }
}

export async function signIn(email: string, password: string): Promise<void> {
  try {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  } catch (e) {
    throw toFriendlyAuthError(e as AuthProblem);
  }
}

export async function signOut(): Promise<void> {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  } catch (e) {
    throw toFriendlyAuthError(e as AuthProblem);
  }
}

export async function sendPasswordReset(email: string): Promise<void> {
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) throw error;
  } catch (e) {
    throw toFriendlyAuthError(e as AuthProblem);
  }
}

export async function getCurrentUserId(): Promise<string | null> {
  try {
    const { data } = await supabase.auth.getSession();
    return data.session?.user.id ?? null;
  } catch {
    return null;
  }
}

export async function requireUserId(): Promise<string> {
  const id = await getCurrentUserId();
  if (!id) throw new Error('Please sign in again.');
  return id;
}

export async function getMyRole(): Promise<UserRole | null> {
  const id = await getCurrentUserId();
  if (!id) return null;
  const { data, error } = await supabase.from('profiles').select('role').eq('id', id).single();
  if (error || !data) throw dbError(error, 'Could not check your account.');
  return data.role as UserRole;
}

export async function signInAsAdmin(email: string, password: string): Promise<void> {
  await signIn(email, password);
  let role: UserRole | null = null;
  try {
    role = await getMyRole();
  } catch (e) {
    await supabase.auth.signOut();
    throw e;
  }
  if (role !== 'admin') {
    await supabase.auth.signOut();
    throw new Error('This account is not an admin.');
  }
}
