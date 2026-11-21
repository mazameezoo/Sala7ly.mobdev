import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { deleteReport, fetchAdminReport } from '../services/adminService';
import { updateReportStatus } from '../services/statusService';
import { AdminReport } from '../models/admin';
import { ReportStatus, StatusUpdate } from '../models/report';

export const STATUS_LABELS: Record<ReportStatus, string> = {
  submitted: 'Submitted',
  verified: 'Verified',
  in_progress: 'In progress',
  fixed: 'Fixed',
};

const STATUSES: ReportStatus[] = ['submitted', 'verified', 'in_progress', 'fixed'];

export function useAdminReport(id: string, enabled: boolean) {
  const [report, setReport] = useState<AdminReport | null>(null);
  const [history, setHistory] = useState<StatusUpdate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await fetchAdminReport(id);
      setReport(data.report);
      setHistory(data.history);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load this report.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      if (enabled) load();
    }, [enabled, load]),
  );

  const changeStatus = async (next: ReportStatus) => {
    if (busy) return;
    setBusy(true);
    setActionError(null);
    try {
      await updateReportStatus(id, next);
      await load();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : 'Could not change the status.');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (onDone: () => void) => {
    if (busy || !report) return;
    setBusy(true);
    setActionError(null);
    try {
      await deleteReport(report);
      setBusy(false);
      onDone();
    } catch (e) {
      setBusy(false);
      setActionError(e instanceof Error ? e.message : 'Could not delete the report.');
    }
  };

  const retry = () => {
    setLoading(true);
    load();
  };

  const nextStatuses = report ? STATUSES.filter((s) => s !== report.status) : [];

  return { report, history, loading, error, busy, actionError, nextStatuses, changeStatus, remove, retry };
}
