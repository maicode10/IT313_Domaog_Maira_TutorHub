import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/context/AuthContext';
import { queryKeys } from '@/hooks/queryKeys';
import { cancelBooking, checkInBooking, createBooking, fetchMyBookings } from '@/services/bookingsApi';

// The signed-in user's bookings. The user id is in the key so two accounts never share a cache.
export function useBookings() {
  const { session } = useAuth();
  const userId = session?.user.id ?? '';
  return useQuery({
    queryKey: queryKeys.myBookings(userId),
    queryFn: fetchMyBookings,
    enabled: userId !== '', // wait until someone is logged in
    staleTime: 30 * 1000,
  });
}

// After any change, invalidate ['bookings'] so the badge, the cards
// and My Bookings refetch by themselves (F11).
function useInvalidateBookings() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: queryKeys.bookings });
}

export function useBookSession() {
  const invalidate = useInvalidateBookings();
  return useMutation({ mutationFn: createBooking, onSuccess: invalidate });
}

export function useCancelBooking() {
  const invalidate = useInvalidateBookings();
  return useMutation({ mutationFn: cancelBooking, onSuccess: invalidate });
}

export function useCheckIn() {
  const invalidate = useInvalidateBookings();
  return useMutation({ mutationFn: checkInBooking, onSuccess: invalidate });
}
