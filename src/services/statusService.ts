import { supabase } from './supabase';
import { dbError, formatTimeAgo } from './helpers';
import { ReportStatus, StatusUpdate } from '../models/report';

interface StatusRow {
  id: string;
  from_status: ReportStatus;
  to_status: ReportStatus;
  created_at: string;
}

export async function updateReportStatus(id: string, nextStatus: ReportStatus): Promise<void> {
  const { error } = await supabase.rpc('change_report_status', { p_report_id: id, p_next: nextStatus });
  if (!error) return;
  if (error.message.includes('Only authorities')) throw new Error('Only authority accounts can change the status.');
  if (error.message.includes('not found') || error.code === '22P02') throw new Error('Hazard not found.');
  throw dbError(error, 'Could not change the status. Please try again.');
}

export async function fetchStatusHistory(reportId: string): Promise<StatusUpdate[]> {
  const { data, error } = await supabase
    .from('status_updates')
    .select('id, from_status, to_status, created_at')
    .eq('report_id', reportId)
    .order('created_at', { ascending: true });
  if (error) throw dbError(error, 'Could not load the status history.');
  return (data as StatusRow[]).map((row) => ({
    id: row.id,
    from: row.from_status,
    to: row.to_status,
    createdAt: formatTimeAgo(row.created_at),
  }));
}
