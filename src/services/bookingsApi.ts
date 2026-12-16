import { supabase } from '@/services/supabase';
import type { Booking, NewBooking } from '@/types/tutoring';

// No .eq('user_id', ...) here on purpose: Row Level Security on the server
// already returns only the signed-in user's rows (F17).
export async function fetchMyBookings(): Promise<Booking[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) {
    throw new Error('Could not load your bookings. Check your connection and try again.');
  }
  return (data ?? []) as Booking[];
}

export async function createBooking(newBooking: NewBooking): Promise<Booking> {
  const { data, error } = await supabase.from('bookings').insert(newBooking).select().single();
  if (error) {
    // 23505 = Postgres "unique violation": this user already booked this session.
    if (error.code === '23505') {
      throw new Error('You already booked this session.');
    }
    throw new Error('Could not save your booking. Please try again.');
  }
  return data as Booking;
}

export async function cancelBooking(bookingId: number): Promise<void> {
  const { error } = await supabase.from('bookings').delete().eq('id', bookingId);
  if (error) {
    throw new Error('Could not cancel your booking. Please try again.');
  }
}

export async function checkInBooking(bookingId: number): Promise<void> {
  const { error } = await supabase
    .from('bookings')
    .update({ checked_in: true })
    .eq('id', bookingId);
  if (error) {
    throw new Error('Could not save your check-in. Please try again.');
  }
}
