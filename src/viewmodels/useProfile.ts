import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Profile } from '../models/user';
import { loadProfile, saveProfile } from '../services/profileService';

export function useProfile() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setProfile(await loadProfile());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load your profile.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const setAlertsOn = async (value: boolean) => {
    if (!profile) return;
    const previous = profile;
    const next = { ...profile, alertsOn: value };
    setProfile(next);
    setSaveError(null);
    try {
      await saveProfile(next);
    } catch (e) {
      setProfile(previous);
      setSaveError(e instanceof Error ? e.message : 'Could not save your setting.');
    }
  };

  const retry = () => {
    setLoading(true);
    load();
  };

  return {
    name: profile?.name || 'Driver',
    email: profile?.email ?? '',
    alertsOn: profile?.alertsOn ?? true,
    setAlertsOn,
    loading,
    error,
    saveError,
    retry,
  };
}
