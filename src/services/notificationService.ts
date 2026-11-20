import { supabase } from './supabase';
import { requireUserId } from './authService';
import { dbError, formatTimeAgo } from './helpers';
import { AppNotification } from '../models/notification';

interface NotificationRow {
  id: string;
  title: string;
  body: string;
  created_at: string;
}

export async function fetchNotifications(): Promise<AppNotification[]> {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from('notifications')
    .select('id, title, body, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw dbError(error, 'Could not load notifications.');
  return (data as NotificationRow[]).map((row) => ({
    id: row.id,
    title: row.title,
    body: row.body,
    time: formatTimeAgo(row.created_at),
  }));
}

export async function addNotification(title: string, body: string): Promise<void> {
  const userId = await requireUserId();
  const { error } = await supabase.from('notifications').insert({ user_id: userId, title, body });
  if (error) throw dbError(error, 'Could not save the notification.');
}

export async function getReadIds(): Promise<string[]> {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from('notifications')
    .select('id')
    .eq('user_id', userId)
    .eq('read', true);
  if (error) throw dbError(error, 'Could not load notifications.');
  return (data ?? []).map((row) => row.id as string);
}

export async function saveReadIds(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const userId = await requireUserId();
  const { error } = await supabase
    .from('notifications')
    .update({ read: true })
    .eq('user_id', userId)
    .in('id', ids);
  if (error) throw dbError(error, 'Could not update notifications.');
}
