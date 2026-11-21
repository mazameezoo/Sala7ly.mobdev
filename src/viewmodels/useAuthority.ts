import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Coords, Report, ReportStatus } from '../models/report';
import { fetchReportsResult } from '../services/reportService';
import { updateReportStatus } from '../services/statusService';
import { getMyRole } from '../services/authService';
import { getCurrentCoords } from '../services/positionService';
import { distanceMeters, formatDistance, plural } from '../services/helpers';

export type QueueFilter = 'all' | 'verified' | 'in_progress' | 'fixed';

type LastFix = { id: string; previous: ReportStatus; category: string; location: string };

export const UNDO_MS = 5000;

export function useAuthority() {
  const [reports, setReports] = useState<Report[]>([]);
  const [offline, setOffline] = useState(false);
  const [here, setHere] = useState<Coords | null>(null);
  const [denied, setDenied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [filter, setFilter] = useState<QueueFilter>('all');
  const [lastFix, setLastFix] = useState<LastFix | null>(null);

  const load = useCallback(async (isRefresh: boolean) => {
    if (isRefresh) setRefreshing(true);
    setError(null);
    try {
      const [result, coords, role] = await Promise.all([
        fetchReportsResult(),
        getCurrentCoords(),
        getMyRole().catch(() => null),
      ]);
      setReports(result.reports);
      setOffline(result.offline);
      setHere(coords);
      setDenied(role !== null && role !== 'authority' && role !== 'admin');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load the queue.');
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

  useEffect(() => {
    if (!lastFix) return;
    const timer = setTimeout(() => setLastFix(null), UNDO_MS);
    return () => clearTimeout(timer);
  }, [lastFix]);

  const change = async (report: Report, next: ReportStatus) => {
    if (busyId || offline) return false;
    setBusyId(report.id);
    setActionError(null);
    try {
      await updateReportStatus(report.id, next);
      await load(false);
      return true;
    } catch (e) {
      setActionError(e instanceof Error ? e.message : 'Could not update the report.');
      return false;
    } finally {
      setBusyId(null);
    }
  };

  const startWork = (report: Report) => change(report, 'in_progress');

  const markFixed = async (report: Report) => {
    const done = await change(report, 'fixed');
    if (done) setLastFix({ id: report.id, previous: report.status, category: report.category, location: report.location });
  };

  const undo = async () => {
    if (!lastFix || busyId) return;
    const fix = lastFix;
    setLastFix(null);
    setBusyId(fix.id);
    setActionError(null);
    try {
      await updateReportStatus(fix.id, fix.previous);
      await load(false);
    } catch (e) {
      setActionError(e instanceof Error ? e.message : 'Could not undo.');
    } finally {
      setBusyId(null);
    }
  };

  const oldestFirst = [...reports].reverse();
  const queue = oldestFirst.filter((r) => r.status === 'verified' || r.status === 'in_progress');
  const visible = filter === 'all' ? queue : oldestFirst.filter((r) => r.status === filter);

  const rows = visible.map((report) => {
    const distance = here ? ` · ${formatDistance(distanceMeters(here, report))}` : '';
    return { report, meta: `${plural(report.verifications, 'check')} · ${report.createdAt}${distance}` };
  });

  const counts = {
    verified: reports.filter((r) => r.status === 'verified').length,
    in_progress: reports.filter((r) => r.status === 'in_progress').length,
    fixed: reports.filter((r) => r.status === 'fixed').length,
  };

  const toggleFilter = (next: Exclude<QueueFilter, 'all'>) => setFilter(filter === next ? 'all' : next);

  const retry = () => {
    setLoading(true);
    load(false);
  };

  return {
    rows,
    counts,
    queueCount: queue.length,
    waitingCount: reports.filter((r) => r.status === 'submitted').length,
    filter,
    toggleFilter,
    offline,
    denied,
    loading,
    refreshing,
    error,
    retry,
    refresh: () => load(true),
    busyId,
    actionError,
    startWork,
    markFixed,
    lastFix,
    undo,
  };
}
