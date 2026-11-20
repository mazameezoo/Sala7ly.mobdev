import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Report } from '../models/report';
import { fetchReports } from '../services/reportService';

export function useHazardMap() {
  const [hazards, setHazards] = useState<Report[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    fetchReports()
      .then(setHazards)
      .catch(() => setError('Could not load hazards on the map.'))
      .finally(() => setLoading(false));
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const selected = hazards.find((h) => h.id === selectedId) ?? null;
  const select = (id: string) => setSelectedId(id);
  const clear = () => setSelectedId(null);

  return { hazards, selected, select, clear, loading, error, retry: load };
}
