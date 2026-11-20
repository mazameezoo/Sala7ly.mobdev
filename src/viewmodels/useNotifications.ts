import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { AppNotification } from '../models/notification';
import { fetchNotifications, getReadIds, saveReadIds } from '../services/notificationService';

export function useNotifications() {
  const [items, setItems] = useState<AppNotification[]>([]);
  const [readIds, setReadIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const load = useCallback(async (isRefresh: boolean) => {
    if (isRefresh) setRefreshing(true);
    setError(null);
    try {
      const [list, read] = await Promise.all([fetchNotifications(), getReadIds()]);
      setItems(list);
      setReadIds(read);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load notifications.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load(false);
    }, [load]),
  );

  const isRead = (id: string) => readIds.includes(id);

  const markRead = async (id: string) => {
    if (readIds.includes(id)) return;
    setReadIds((prev) => [...prev, id]);
    setActionError(null);
    try {
      await saveReadIds([id]);
    } catch (e) {
      setReadIds((prev) => prev.filter((x) => x !== id));
      setActionError(e instanceof Error ? e.message : 'Could not update the notification.');
    }
  };

  const markAllRead = async () => {
    const unreadIds = items.filter((n) => !readIds.includes(n.id)).map((n) => n.id);
    if (unreadIds.length === 0) return;
    setReadIds((prev) => [...prev, ...unreadIds]);
    setActionError(null);
    try {
      await saveReadIds(unreadIds);
    } catch (e) {
      setReadIds((prev) => prev.filter((x) => !unreadIds.includes(x)));
      setActionError(e instanceof Error ? e.message : 'Could not update the notifications.');
    }
  };

  const retry = () => {
    setLoading(true);
    load(false);
  };

  const unread = items.filter((n) => !readIds.includes(n.id)).length;

  return { notifications: items, isRead, markRead, markAllRead, unread, loading, refreshing, error, actionError, retry, refresh: () => load(true) };
}
