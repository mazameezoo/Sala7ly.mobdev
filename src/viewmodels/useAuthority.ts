import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Report, ReportStatus } from '../models/report';
import { fetchReports } from '../services/reportService';
import { updateReportStatus } from '../services/statusService';

type LastFix = { id: string; previous: ReportStatus; category: string };

export function useAuthority() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [lastFix, setLastFix] = useState<LastFix | null>(null);

  const load = useCallback(async (isRefresh: boolean) => {
    if (isRefresh) setRefreshing(true);
    setError(null);
    try {
      setReports(await fetchReports());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load reports.');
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
    const timer = setTimeout(() => setLastFix(null), 5000);
    return () => clearTimeout(timer);
  }, [lastFix]);

  const markFixed = async (report: Report) => {
    if (busyId) return;
    setBusyId(report.id);
    setActionError(null);
    try {
      await updateReportStatus(report.id, 'fixed');
      setLastFix({ id: report.id, previous: report.status, category: report.category });
      await load(false);
    } catch (e) {
      setActionError(e instanceof Error ? e.message : 'Could not update the report.');
    } finally {
      setBusyId(null);
    }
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

  const open = reports.filter((r) => r.status !== 'fixed');

  const retry = () => {
    setLoading(true);
    load(false);
  };

  return {
    open,
    fixedCount: reports.length - open.length,
    loading,
    refreshing,
    error,
    retry,
    refresh: () => load(true),
    busyId,
    actionError,
    markFixed,
    lastFix,
    undo,
  };
}
