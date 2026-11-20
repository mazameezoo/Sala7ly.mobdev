import { supabase } from './supabase';
import { dbError, formatTimeAgo } from './helpers';
import { ReportRow, toReport } from './reportService';
import { fetchStatusHistory } from './statusService';
import { AdminReport, AdminUser } from '../models/admin';
import { StatusUpdate } from '../models/report';
import { UserRole } from '../models/user';

const BUCKET = 'hazard-photos';

interface ProfileRow {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  created_at: string;
}

function toAdminReport(row: ReportRow, reporterEmail: string): AdminReport {
  return {
    ...toReport(row),
    reporterEmail,
    createdOn: new Date(row.created_at).toLocaleString(),
  };
}

function photoPath(url?: string): string | null {
  if (!url) return null;
  const marker = `/${BUCKET}/`;
  const index = url.indexOf(marker);
  return index === -1 ? null : url.slice(index + marker.length);
}

export async function fetchAdminData(): Promise<{ reports: AdminReport[]; users: AdminUser[] }> {
  const [reportsResult, usersResult] = await Promise.all([
    supabase.from('reports').select('*').order('created_at', { ascending: false }),
    supabase.from('profiles').select('id, name, email, role, created_at').order('created_at', { ascending: true }),
  ]);
  if (reportsResult.error) throw dbError(reportsResult.error, 'Could not load reports.');
  if (usersResult.error) throw dbError(usersResult.error, 'Could not load users.');
  const profiles = usersResult.data as ProfileRow[];
  const emailOf = (id: string) => profiles.find((p) => p.id === id)?.email ?? 'Unknown';
  const rows = reportsResult.data as ReportRow[];
  const reports = rows.map((row) => toAdminReport(row, emailOf(row.user_id)));
  const users = profiles.map((p) => ({
    id: p.id,
    name: p.name || 'No name',
    email: p.email,
    role: p.role,
    reportCount: rows.filter((row) => row.user_id === p.id).length,
    joined: formatTimeAgo(p.created_at),
  }));
  return { reports, users };
}

export async function fetchAdminReport(id: string): Promise<{ report: AdminReport; history: StatusUpdate[] }> {
  const { data, error } = await supabase.from('reports').select('*').eq('id', id).single();
  if (error || !data) throw dbError(error, 'Hazard not found.');
  const row = data as ReportRow;
  const { data: owner } = await supabase.from('profiles').select('email').eq('id', row.user_id).single();
  const history = await fetchStatusHistory(id);
  return { report: toAdminReport(row, owner?.email ?? 'Unknown'), history };
}

export async function deleteReport(report: AdminReport): Promise<void> {
  const { data, error } = await supabase.from('reports').delete().eq('id', report.id).select('id');
  if (error) throw dbError(error, 'Could not delete the report.');
  if (!data || data.length === 0) throw new Error('Only admins can delete reports.');
  const path = photoPath(report.photoUri);
  if (path) await supabase.storage.from(BUCKET).remove([path]);
}
