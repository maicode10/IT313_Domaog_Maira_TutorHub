import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/hooks/queryKeys';
import { fetchSessions } from '@/services/sessionsApi';
import type { TutorSession } from '@/types/tutoring';

const FIVE_MINUTES = 5 * 60 * 1000;

// All sessions. Data stays "fresh" for 5 minutes, so switching tabs does not refetch.
export function useSessions() {
  return useQuery({
    queryKey: queryKeys.sessions,
    queryFn: fetchSessions,
    staleTime: FIVE_MINUTES,
  });
}

// One session by id. It reuses the same cached list, so no extra request.
export function useSession(sessionId: number) {
  return useQuery({
    queryKey: queryKeys.sessions,
    queryFn: fetchSessions,
    staleTime: FIVE_MINUTES,
    select: (sessions: TutorSession[]) => sessions.find((s) => s.id === sessionId),
  });
}
