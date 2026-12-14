import type { CategoryFilter, TutorSession } from '@/types/tutoring';

export function filterSessions(
  sessions: TutorSession[],
  query: string,
  category: CategoryFilter,
): TutorSession[] {
  const q = query.trim().toLowerCase();

  return sessions.filter((session) => {
    const matchesCategory = category === 'All' || session.category === category;
    const matchesQuery =
      q === '' ||
      session.subject.toLowerCase().includes(q) ||
      session.tutor.toLowerCase().includes(q);
    return matchesCategory && matchesQuery;
  });
}