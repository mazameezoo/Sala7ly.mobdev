import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Report, ReportStatus, StatusUpdate } from '../models/report';
import { fetchMyReports } from '../services/reportService';
import { fetchStatusHistory } from '../services/statusService';

const order: ReportStatus[] = ['submitted', 'verified', 'in_progress', 'fixed'];

const titles: Record<ReportStatus, string> = {
  submitted: 'Report submitted',
  verified: 'Verified by drivers',
  in_progress: 'Crew on site',
  fixed: 'Fixed by the authority',
};

export function useReportStatus(id: string) {
  const [report, setReport] = useState<Report | null>(null);
  const [history, setHistory] = useState<StatusUpdate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [mine, changes] = await Promise.all([fetchMyReports(), fetchStatusHistory(id)]);
      setReport(mine.find((r) => r.id === id) ?? null);
      setHistory(changes);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load this report.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const reached = report ? order.indexOf(report.status) : -1;
  const timeFor = (key: ReportStatus) => {
    if (key === 'submitted') return report?.createdAt ?? null;
    const change = [...history].reverse().find((h) => h.to === key);
    return change ? change.createdAt : null;
  };

  const steps = order.map((key, index) => ({
    key,
    title: titles[key],
    done: index <= reached,
    time: index <= reached ? timeFor(key) : null,
  }));

  const retry = () => {
    setLoading(true);
    load();
  };

  return { report, steps, loading, error, retry };
}
