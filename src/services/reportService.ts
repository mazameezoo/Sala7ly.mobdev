import { supabase } from './supabase';
import { loadJson, saveJson } from './storage';
import { requireUserId } from './authService';
import { addNotification } from './notificationService';
import { dbError, formatTimeAgo } from './helpers';
import { Report } from '../models/report';

const CACHE_KEY = 'sala7ly.reports.cache';
const BUCKET = 'hazard-photos';

export const demoMode: 'normal' | 'empty' | 'error' = 'normal';

export interface ReportRow {
  id: string;
  user_id: string;
  category: Report['category'];
  description: string;
  photo_url: string | null;
  latitude: number;
  longitude: number;
  location: string;
  status: Report['status'];
  verifications: number;
  created_at: string;
}

export function toReport(row: ReportRow): Report {
  return {
    id: row.id,
    userId: row.user_id,
    category: row.category,
    description: row.description || undefined,
    photoUri: row.photo_url ?? undefined,
    latitude: row.latitude,
    longitude: row.longitude,
    location: row.location,
    status: row.status,
    verifications: row.verifications,
    createdAt: formatTimeAgo(row.created_at),
  };
}

async function readCache(): Promise<Report[]> {
  try {
    return await loadJson<Report[]>(CACHE_KEY, []);
  } catch {
    return [];
  }
}

export async function saveReports(reports: Report[]): Promise<void> {
  await saveJson(CACHE_KEY, reports);
}

export async function fetchReportsResult(): Promise<{ reports: Report[]; offline: boolean }> {
  if (demoMode === 'error') throw new Error('Network error');
  if (demoMode === 'empty') return { reports: [], offline: false };
  const { data, error } = await supabase
    .from('reports')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) {
    const cached = await readCache();
    if (cached.length > 0) return { reports: cached, offline: true };
    throw dbError(error, 'Could not load hazards. Please try again.');
  }
  const reports = (data as ReportRow[]).map(toReport);
  await saveReports(reports).catch(() => undefined);
  return { reports, offline: false };
}

export async function fetchReports(): Promise<Report[]> {
  const result = await fetchReportsResult();
  return result.reports;
}

export async function fetchMyReports(): Promise<Report[]> {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from('reports')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw dbError(error, 'Could not load your reports.');
  return (data as ReportRow[]).map(toReport);
}

async function uploadPhoto(userId: string, uri: string): Promise<string> {
  if (uri.startsWith('http')) return uri;
  try {
    const body = await fetch(uri).then((res) => res.arrayBuffer());
    const path = `${userId}/${Date.now()}.jpg`;
    const { error } = await supabase.storage.from(BUCKET).upload(path, body, { contentType: 'image/jpeg' });
    if (error) throw error;
    return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  } catch (e) {
    throw dbError(e as { message?: string }, 'Could not upload the photo. Please try again.');
  }
}

export async function addReport(report: Report): Promise<Report> {
  const userId = await requireUserId();
  const photoUrl = report.photoUri ? await uploadPhoto(userId, report.photoUri) : null;
  const { data, error } = await supabase
    .from('reports')
    .insert({
      user_id: userId,
      category: report.category,
      description: report.description ?? '',
      photo_url: photoUrl,
      latitude: report.latitude,
      longitude: report.longitude,
      location: report.location,
    })
    .select()
    .single();
  if (error || !data) throw dbError(error, 'Could not save the report. Please try again.');
  const saved = toReport(data as ReportRow);
  const cached = await readCache();
  await saveReports([saved, ...cached]).catch(() => undefined);
  await addNotification('Report received', `Thanks! Your ${saved.category.toLowerCase()} report at ${saved.location} was sent.`).catch(() => undefined);
  return saved;
}

export async function updateReport(id: Report['id'], changes: Partial<Report>): Promise<void> {
  const row: Record<string, string> = {};
  if (changes.category) row.category = changes.category;
  if (changes.description !== undefined) row.description = changes.description;
  if (changes.location) row.location = changes.location;
  if (changes.status) row.status = changes.status;
  if (Object.keys(row).length === 0) return;
  const { data, error } = await supabase.from('reports').update(row).eq('id', id).select('id');
  if (error) throw dbError(error, 'Could not update the hazard.');
  if (!data || data.length === 0) throw new Error('You are not allowed to change this hazard.');
}
