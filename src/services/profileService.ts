import { supabase } from './supabase';
import { requireUserId } from './authService';
import { dbError } from './helpers';
import { Profile } from '../models/user';

export type { Profile };

export async function loadProfile(): Promise<Profile> {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from('profiles')
    .select('name, email, alerts_on')
    .eq('id', userId)
    .single();
  if (error || !data) throw dbError(error, 'Could not load your profile.');
  return { name: data.name, email: data.email, alertsOn: data.alerts_on };
}

export async function saveProfile(profile: Profile): Promise<void> {
  if (profile.name.trim().length < 2) throw new Error('Name must be at least 2 characters.');
  const userId = await requireUserId();
  const { error } = await supabase
    .from('profiles')
    .update({ name: profile.name.trim(), alerts_on: profile.alertsOn })
    .eq('id', userId);
  if (error) throw dbError(error, 'Could not save your profile.');
}
