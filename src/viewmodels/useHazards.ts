import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Report, HazardCategory, Coords } from '../models/report';
import { fetchReports } from '../services/reportService';
import { getCurrentCoords } from '../services/positionService';
import { distanceMeters, formatDistance } from '../services/helpers';

export function useHazards() {
  const [all, setAll] = useState<Report[]>([]);
  const [here, setHere] = useState<Coords | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<HazardCategory | 'All'>('All');

  const load = useCallback(async (isRefresh: boolean) => {
    if (isRefresh) setRefreshing(true);
    setError(null);
    try {
      const [reports, coords] = await Promise.all([fetchReports(), getCurrentCoords()]);
      setAll(reports);
      setHere(coords);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load hazards.');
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

  const filtered = filter === 'All' ? all : all.filter((r) => r.category === filter);
  const rows = filtered
    .map((report) => {
      const distance = here ? distanceMeters(here, report) : null;
      const meta = distance === null ? report.createdAt : `${formatDistance(distance)} · ${report.createdAt}`;
      return { report, distance, meta };
    })
    .sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));

  const retry = () => {
    setLoading(true);
    load(false);
  };

  return { rows, filter, setFilter, loading, refreshing, error, retry, refresh: () => load(true) };
}
