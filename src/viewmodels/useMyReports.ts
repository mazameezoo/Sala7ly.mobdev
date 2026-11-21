import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Report, ReportStatus } from '../models/report';
import { fetchMyReports } from '../services/reportService';

export type StatusFilter = 'all' | ReportStatus;

export function useMyReports() {
  const [all, setAll] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<StatusFilter>('all');

  const load = useCallback(async (isRefresh: boolean) => {
    if (isRefresh) setRefreshing(true);
    setError(null);
    try {
      setAll(await fetchMyReports());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load your reports.');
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

  const counts = {
    submitted: all.filter((r) => r.status === 'submitted').length,
    verified: all.filter((r) => r.status === 'verified').length,
    in_progress: all.filter((r) => r.status === 'in_progress').length,
    fixed: all.filter((r) => r.status === 'fixed').length,
  };
  const reports = filter === 'all' ? all : all.filter((r) => r.status === filter);
  const total = all.length;
  const fixedRatio = total === 0 ? 0 : counts.fixed / total;

  const toggleFilter = (status: ReportStatus) => setFilter(filter === status ? 'all' : status);

  const retry = () => {
    setLoading(true);
    load(false);
  };

  return { reports, total, counts, fixedRatio, filter, toggleFilter, loading, refreshing, error, retry, refresh: () => load(true) };
}
