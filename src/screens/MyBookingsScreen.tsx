import { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import StatusView from '@/components/StatusView';
import { useBookings } from '@/hooks/useBookings';
import { useSessions } from '@/hooks/useSessions';
import type { TabScreenProps } from '@/navigation/types';
import { colors } from '@/theme/colors';
import type { Booking, TutorSession } from '@/types/tutoring';

type BookedSession = { booking: Booking; session: TutorSession };

// Stage 4 version: a plain list. Stage 5 groups it by day (F22).
export default function MyBookingsScreen({ navigation }: TabScreenProps<'MyBookings'>) {
  const sessionsQuery = useSessions();
  const bookingsQuery = useBookings();

  // Join each booking with its session so we can show the subject and time.
  const items = useMemo(() => {
    const sessions = sessionsQuery.data ?? [];
    const result: BookedSession[] = [];
    for (const booking of bookingsQuery.data ?? []) {
      const session = sessions.find((s) => s.id === booking.session_id);
      if (session) result.push({ booking, session });
    }
    return result;
  }, [bookingsQuery.data, sessionsQuery.data]);

  if (bookingsQuery.isLoading || sessionsQuery.isLoading) {
    return <StatusView mode="loading" message="Loading your bookings..." />;
  }
  if (bookingsQuery.isError || sessionsQuery.isError) {
    return (
      <StatusView
        mode="error"
        message="Could not load your bookings. Check your connection."
        onRetry={() => {
          void bookingsQuery.refetch();
          void sessionsQuery.refetch();
        }}
      />
    );
  }

  return (
    <FlatList
      style={styles.container}
      data={items}
      keyExtractor={(item) => String(item.booking.id)}
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('SessionDetails', { sessionId: item.session.id })}
          style={({ pressed }) => [styles.row, pressed && styles.pressed]}
        >
          <View style={[styles.dot, { backgroundColor: item.session.color }]} />
          <View style={styles.rowBody}>
            <Text style={styles.subject}>{item.session.subject}</Text>
            <Text style={styles.meta}>
              {item.session.day} {item.session.start_time}–{item.session.end_time} · {item.session.room}
            </Text>
          </View>
          {item.booking.checked_in && <Text style={styles.checked}>Checked in</Text>}
        </Pressable>
      )}
      ListEmptyComponent={
        <Text style={styles.empty}>No bookings yet. Book a session from the Sessions tab.</Text>
      }
      refreshing={bookingsQuery.isRefetching}
      onRefresh={() => void bookingsQuery.refetch()}
      contentContainerStyle={styles.content}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 32 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 10,
  },
  pressed: { opacity: 0.75 },
  dot: { width: 12, height: 12, borderRadius: 6 },
  rowBody: { flex: 1 },
  subject: { fontWeight: '700', color: colors.text },
  meta: { color: colors.muted, fontSize: 13, marginTop: 2 },
  checked: { color: colors.success, fontWeight: '700', fontSize: 12 },
  empty: { textAlign: 'center', marginTop: 40, color: colors.muted },
});
