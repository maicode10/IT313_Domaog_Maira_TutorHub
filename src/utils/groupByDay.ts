import { DAYS, type Booking, type Day, type TutorSession } from '@/types/tutoring';

export type BookedSession = { booking: Booking; session: TutorSession };

export type DaySection = { title: Day; data: BookedSession[] };

export function joinBookings(bookings: Booking[], sessions: TutorSession[]): BookedSession[] {
  const result: BookedSession[] = [];
  for (const booking of bookings) {
    const session = sessions.find((s) => s.id === booking.session_id);
    if (session) result.push({ booking, session });
  }
  return result;
}

export function groupByDay(items: BookedSession[]): DaySection[] {
  return DAYS.map((day) => ({
    title: day,
    data: items
      .filter((item) => item.session.day === day)
      .sort((a, b) => a.session.start_time.localeCompare(b.session.start_time)),
  })).filter((section) => section.data.length > 0);
}
