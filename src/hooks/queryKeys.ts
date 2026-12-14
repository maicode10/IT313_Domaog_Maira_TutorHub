export const queryKeys = {
  sessions: ['sessions'] as const,
  bookings: ['bookings'] as const,
  myBookings: (userId: string) => ['bookings', userId] as const,
};
