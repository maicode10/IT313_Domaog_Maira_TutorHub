import type { TutorSession } from '@/types/tutoring';

export function toMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}
export function hasConflict(
  candidate: TutorSession,
  bookedSessions: TutorSession[],
): TutorSession | null {
  const start = toMinutes(candidate.start_time);
  const end = toMinutes(candidate.end_time);

  for (const other of bookedSessions) {
    if (other.id === candidate.id) continue; 
    if (other.day !== candidate.day) continue;

    const otherStart = toMinutes(other.start_time);
    const otherEnd = toMinutes(other.end_time);
    if (start < otherEnd && end > otherStart) {
      return other;
    }
  }
  return null;
}
