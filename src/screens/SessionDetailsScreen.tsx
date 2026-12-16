
import { useLayoutEffect } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

import PrimaryButton from '@/components/PrimaryButton';
import StatusView from '@/components/StatusView';
import { useBookings, useCancelBooking } from '@/hooks/useBookings';
import { useSession } from '@/hooks/useSessions';
import type { SessionDetailsProps } from '@/navigation/types';
import { colors } from '@/theme/colors';

export default function SessionDetailsScreen({ route, navigation }: SessionDetailsProps) {
  const { sessionId } = route.params;
  const { data: session, isLoading } = useSession(sessionId);
  const { data: bookings = [] } = useBookings();

  const booking = bookings.find((b) => b.session_id === sessionId);
  const cancelMutation = useCancelBooking();

  useLayoutEffect(() => {
    if (session) navigation.setOptions({ title: session.subject });
  }, [navigation, session]);

  if (isLoading) {
    return <StatusView mode="loading" message="Loading session..." />;
  }

  if (!session) {
    return <StatusView mode="error" message="This session was not found." />;
  }

  const handleCancel = () => {
    if (!booking) return;

    Alert.alert('Cancel booking?', `Remove your booking for ${session.subject}?`, [
      { text: 'Keep it', style: 'cancel' },
      {
        text: 'Cancel booking',
        style: 'destructive',
        onPress: () =>
          cancelMutation.mutate(booking.id, {
            onError: (e) => Alert.alert('Could not cancel', e.message),
          }),
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={[styles.hero, { backgroundColor: session.color }]}>
        <Text style={styles.heroInitial}>{session.subject.charAt(0)}</Text>
      </View>

      <Text style={styles.subject}>{session.subject}</Text>
      <Text style={styles.tutor}>with {session.tutor}</Text>

      {booking && (
        <View style={[styles.badge, booking.checked_in ? styles.checkedBadge : styles.bookedBadge]}>
          <Text style={styles.badgeText}>
            {booking.checked_in ? 'Checked in' : 'Booked'}
          </Text>
        </View>
      )}

      <View style={styles.infoCard}>
        <Info label="Category" value={session.category} />
        <Info label="Schedule" value={`${session.day} ${session.start_time}–${session.end_time}`} />
        <Info label="Room" value={session.room} />
        <Info label="Seats" value={String(session.seats)} />
      </View>

      <Text style={styles.description}>{session.description}</Text>

      {booking ? (
        <PrimaryButton
          title="Cancel booking"
          variant="danger"
          onPress={handleCancel}
          loading={cancelMutation.isPending}
        />
      ) : (
        <PrimaryButton
          title="Book this session"
          onPress={() => navigation.navigate('BookSession', { sessionId })}
        />
      )}
    </ScrollView>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 40 },
  hero: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  heroInitial: { color: colors.white, fontSize: 32, fontWeight: '800' },
  subject: {
    marginTop: 12,
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
    textAlign: 'center',
  },
  tutor: { textAlign: 'center', color: colors.muted, marginTop: 2 },
  badge: {
    alignSelf: 'center',
    marginTop: 10,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  bookedBadge: { backgroundColor: colors.primaryLight },
  checkedBadge: { backgroundColor: colors.successLight },
  badgeText: { fontWeight: '700', color: colors.primaryDark },
  infoCard: {
    marginTop: 16,
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  infoLabel: { color: colors.muted },
  infoValue: { color: colors.text, fontWeight: '600', flexShrink: 1, textAlign: 'right' },
  description: { marginVertical: 16, color: colors.text, lineHeight: 21 },
});
