import type { Booking } from '@/types/tutoring';
import { groupByDay, joinBookings } from '@/utils/groupByDay';
import { validateBooking, validateRegister } from '@/utils/validation';
import { calculus, dataStructures, webDev } from '@/testing/sampleData';

const booking = (id: number, sessionId: number): Booking => ({
  id,
  user_id: 'user-1',
  session_id: sessionId,
  student_id: '2024123456',
  topic: 'Exam review',
  checked_in: false,
  created_at: '2026-12-14T00:00:00Z',
});

describe('groupByDay (F22)', () => {
  it('groups bookings by day in weekday order, earliest first', () => {
    const items = joinBookings(
      [booking(1, webDev.id), booking(2, calculus.id), booking(3, dataStructures.id)],
      [dataStructures, calculus, webDev],
    );
    const sections = groupByDay(items);
    expect(sections.map((s) => s.title)).toEqual(['Mon', 'Tue']);
    expect(sections[0].data.map((d) => d.session.subject)).toEqual(['Data Structures', 'Calculus 1']);
  });
});

describe('validation', () => {
  it('checks the student ID and the topic', () => {
    expect(validateBooking('12345', 'Hi')).toEqual({
      studentId: 'Student ID must be exactly 10 digits.',
      topic: 'Topic must be at least 5 characters.',
    });
    expect(validateBooking('2024123456', 'Stacks and queues')).toEqual({});
  });

  it('checks that the two passwords match on Register', () => {
    expect(validateRegister('maira@example.com', 'secret1', 'secret2').confirm).toBe(
      'Passwords do not match.',
    );
  });
});
