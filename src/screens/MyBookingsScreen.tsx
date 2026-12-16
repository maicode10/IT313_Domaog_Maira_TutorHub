import { useMemo } from 'react';
import { Pressable, SectionList, StyleSheet, Text, View } from 'react-native';

import StatusView from '@/components/StatusView';
import { useBookings } from '@/hooks/useBookings';
import { useSessions } from '@/hooks/useSessions';
import type { TabScreenProps } from '@/navigation/types';
import { colors } from '@/theme/colors';
import { groupByDay, joinBookings } from '@/utils/groupByDay';

const DAY_NAMES = {
  Mon: 'Monday',
  Tue: 'Tuesday',
  Wed: 'Wednesday',
  Thu: 'Thursday',
  Fri: 'Friday',
  Sat: 'Saturday',
} as const;

// F22 (own enhancement): bookings grouped by day, in weekday order, like a weekly planner.
export default function MyBookingsScreen({ navigation }: TabScreenProps<'MyBookings'>) {
  const sessionsQuery = useSessions();
  const bookingsQuery = useBookings();

  const sections = useMemo(
    () => groupByDay(joinBookings(bookingsQuery.data ?? [], sessionsQuery.data ?? [])),
    [bookingsQuery.data, sessionsQuery.data],
  );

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
    <SectionList
      style={styles.container}
      sections={sections}
      keyExtractor={(item) => String(item.booking.id)}
      renderSectionHeader={({ section }) => (
        <Text style={styles.sectionHeader}>{DAY_NAMES[section.title]}</Text>
      )}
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
              {item.session.start_time}–{item.session.end_time} · {item.session.room}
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
      stickySectionHeadersEnabled={false}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 32 },
  sectionHeader: {
    marginTop: 12,
    marginBottom: 6,
    fontSize: 14,
    fontWeight: '800',
    color: colors.primaryDark,
    textTransform: 'uppercase',
  },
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
