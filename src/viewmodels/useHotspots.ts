import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Report, HAZARD_CATEGORIES } from '../models/report';
import { fetchReports } from '../services/reportService';

export function useHotspots() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setReports(await fetchReports());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load the stats.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const rows = HAZARD_CATEGORIES.map((c) => ({
    category: c,
    count: reports.filter((r) => r.category === c).length,
  }));
  const sorted = [...rows].sort((a, b) => b.count - a.count);
  const max = Math.max(...rows.map((r) => r.count), 1);
  const topLabel = sorted[0].count > 0 ? sorted[0].category : '—';

  const retry = () => {
    setLoading(true);
    load();
  };

  return { rows: sorted, max, total: reports.length, topLabel, loading, error, retry };
}
