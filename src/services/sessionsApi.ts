import { supabase } from '@/services/supabase';
import type { TutorSession } from '@/types/tutoring';

export async function fetchSessions(): Promise<TutorSession[]> {
  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .order('id');

  if (error) {
    console.error('SUPABASE ERROR:', error);
    throw new Error('Could not load sessions. Check your connection and try again.');
  }

  return (data ?? []) as TutorSession[];
}