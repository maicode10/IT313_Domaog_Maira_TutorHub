
import { useLayoutEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

import PrimaryButton from '@/components/PrimaryButton';
import StatusView from '@/components/StatusView';
import { useBookings, useCancelBooking, useCheckIn } from '@/hooks/useBookings';
import { useSession } from '@/hooks/useSessions';
import type { SessionDetailsProps } from '@/navigation/types';
import {
  cancelReminder,
  getCurrentPosition,
  openAppSettings,
  scheduleReminder,
} from '@/services/device';
import { useReminderStore } from '@/store/useReminderStore';
import { colors } from '@/theme/colors';
import { CHECK_IN_RADIUS_M, distanceM } from '@/utils/distance';

export default function SessionDetailsScreen({ route, navigation }: SessionDetailsProps) {
  const { sessionId } = route.params;
  const { data: session, isLoading } = useSession(sessionId);
  const { data: bookings = [] } = useBookings();

  const booking = bookings.find((b) => b.session_id === sessionId);
  const cancelMutation = useCancelBooking();
  const checkInMutation = useCheckIn();
  const [locating, setLocating] = useState(false);

  const reminderId = useReminderStore((s) => s.reminders[sessionId]);
  const addReminder = useReminderStore((s) => s.addReminder);
  const removeReminder = useReminderStore((s) => s.removeReminder);

  useLayoutEffect(() => {
    if (session) navigation.setOptions({ title: session.subject });
  }, [navigation, session]);

  if (isLoading) {
    return <StatusView mode="loading" message="Loading session..." />;
  }

  if (!session) {
    return <StatusView mode="error" message="This session was not found." />;
  }

  const handleCheckIn = async () => {
    if (!booking) return;

    setLocating(true);

    try {
      const position = await getCurrentPosition();

      if (position.status === 'denied') {
        Alert.alert(
          'Location is off',
          'TutorHub needs your location to confirm you are at the room.',
          position.canAskAgain
            ? [{ text: 'OK' }]
            : [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Open Settings', onPress: openAppSettings },
              ],
        );
        return;
      }

      const meters = distanceM(
        position.lat,
        position.lng,
        session.lat,
        session.lng,
      );

      if (meters > CHECK_IN_RADIUS_M) {
        Alert.alert(
          'Too far from the room',
          `You are about ${Math.round(meters)} m away. Move within ${CHECK_IN_RADIUS_M} m of ${session.room} to check in.`,
        );
        return;
      }

      checkInMutation.mutate(booking.id, {
        onSuccess: () =>
          Alert.alert('Checked in', `Enjoy your ${session.subject} session!`),
        onError: (e) => Alert.alert('Check-in failed', e.message),
      });
    } catch {
      Alert.alert(
        'Location error',
        'We could not read your location. Please try again.',
      );
    } finally {
      setLocating(false);
    }
  };

  const handleReminder = async () => {
    // A second tap cancels the reminder.
    if (reminderId) {
      await cancelReminder(reminderId);
      removeReminder(sessionId);
      Alert.alert('Reminder canceled');
      return;
    }

    const id = await scheduleReminder(session.subject, session.room);

    if (id === null) {
      Alert.alert(
        'Notifications are off',
        'Allow notifications to get session reminders.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: openAppSettings },
        ],
      );
      return;
    }

    addReminder(sessionId, id);
    Alert.alert('Reminder set', 'You will get a reminder in a few seconds.');
  };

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
        <>
          {!booking.checked_in && (
            <PrimaryButton
              title="Check in"
              onPress={() => void handleCheckIn()}
              loading={locating || checkInMutation.isPending}
            />
          )}

          <PrimaryButton
            title={reminderId ? 'Cancel reminder' : 'Remind me'}
            variant="outline"
            onPress={() => void handleReminder()}
          />

          <PrimaryButton
            title="Cancel booking"
            variant="danger"
            onPress={handleCancel}
            loading={cancelMutation.isPending}
          />
        </>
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
