import { supabase } from './supabase';
import { getCurrentUserId, requireUserId } from './authService';
import { dbError } from './helpers';
import { Report } from '../models/report';

export async function getVerifiedIds(): Promise<string[]> {
  const userId = await getCurrentUserId();
  if (!userId) return [];
  const { data, error } = await supabase.from('verifications').select('report_id').eq('user_id', userId);
  if (error) throw dbError(error, 'Could not load your verifications.');
  return (data ?? []).map((row) => row.report_id as string);
}

export async function verifyReport(id: Report['id']): Promise<number> {
  const userId = await requireUserId();
  const { error } = await supabase.from('verifications').insert({ report_id: id, user_id: userId });
  if (error) {
    if (error.code === '23505') throw new Error('You already verified this hazard.');
    if (error.code === '23503' || error.code === '22P02') throw new Error('Hazard not found.');
    throw dbError(error, 'Could not verify this hazard. Please try again.');
  }
  const { data, error: readError } = await supabase.from('reports').select('verifications').eq('id', id).single();
  if (readError || !data) throw dbError(readError, 'Hazard not found.');
  return data.verifications as number;
}
