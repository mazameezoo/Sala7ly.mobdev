import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { fetchAdminData } from '../services/adminService';
import { AdminReport, AdminUser } from '../models/admin';
import { ReportStatus } from '../models/report';

export type AdminTab = 'reports' | 'users';
export type StatusFilter = 'all' | ReportStatus;

export const ADMIN_TABS: { key: AdminTab; label: string }[] = [
  { key: 'reports', label: 'All reports' },
  { key: 'users', label: 'Users' },
];

export const STATUS_FILTERS: { key: StatusFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'submitted', label: 'Submitted' },
  { key: 'verified', label: 'Verified' },
  { key: 'in_progress', label: 'In progress' },
  { key: 'fixed', label: 'Fixed' },
];

export function useAdminDashboard(enabled: boolean) {
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<AdminTab>('reports');
  const [filter, setFilter] = useState<StatusFilter>('all');

  const load = useCallback(async (isRefresh: boolean) => {
    if (isRefresh) setRefreshing(true);
    setError(null);
    try {
      const data = await fetchAdminData();
      setReports(data.reports);
      setUsers(data.users);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load the dashboard.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (enabled) load(false);
    }, [enabled, load]),
  );

  const visibleReports = filter === 'all' ? reports : reports.filter((r) => r.status === filter);

  const cards = [
    { label: 'Reports', value: reports.length },
    { label: 'Open', value: reports.filter((r) => r.status !== 'fixed').length },
    { label: 'Fixed', value: reports.filter((r) => r.status === 'fixed').length },
    { label: 'Users', value: users.length },
    { label: 'Photos', value: reports.filter((r) => r.photoUri).length },
  ];

  const retry = () => {
    setLoading(true);
    load(false);
  };

  return {
    loading,
    refreshing,
    error,
    tab,
    setTab,
    filter,
    setFilter,
    reports: visibleReports,
    users,
    cards,
    refresh: () => load(true),
    retry,
  };
}
