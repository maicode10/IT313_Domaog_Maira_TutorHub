
import { useCallback, useMemo } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import FilterChip from '@/components/FilterChip';
import SessionCard from '@/components/SessionCard';
import StatusView from '@/components/StatusView';
import { useBookings } from '@/hooks/useBookings';
import { useSessions } from '@/hooks/useSessions';
import type { TabScreenProps } from '@/navigation/types';
import { useFilterStore } from '@/store/useFilterStore';
import { colors } from '@/theme/colors';
import { CATEGORIES, type TutorSession } from '@/types/tutoring';
import { filterSessions } from '@/utils/filterSessions';
import { hasConflict } from '@/utils/hasConflict';

export default function SessionsScreen({ navigation }: TabScreenProps<'Sessions'>) {
  // Load sessions from Supabase.
  const {
    data: sessions = [],
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
  } = useSessions();

  // Load the signed-in user's bookings.
  const { data: bookings = [] } = useBookings();

  const query = useFilterStore((s) => s.query);
  const category = useFilterStore((s) => s.category);
  const setQuery = useFilterStore((s) => s.setQuery);
  const setCategory = useFilterStore((s) => s.setCategory);
  const clear = useFilterStore((s) => s.clear);

  const filtered = useMemo(
    () => filterSessions(sessions, query, category),
    [sessions, query, category],
  );

  // Store booked session IDs for quick checking.
  const bookedIds = useMemo(
    () => new Set(bookings.map((b) => b.session_id)),
    [bookings],
  );

  // F21: Find unbooked sessions that overlap with existing bookings.
  const conflictIds = useMemo(() => {
    const booked = sessions.filter((s) => bookedIds.has(s.id));
    const ids = new Set<number>();

    for (const s of sessions) {
      if (!bookedIds.has(s.id) && hasConflict(s, booked)) {
        ids.add(s.id);
      }
    }

    return ids;
  }, [sessions, bookedIds]);

  const openSession = useCallback(
    (sessionId: number) => navigation.navigate('SessionDetails', { sessionId }),
    [navigation],
  );

  const renderItem = useCallback(
    ({ item }: { item: TutorSession }) => (
      <SessionCard
        session={item}
        booked={bookedIds.has(item.id)}
        conflict={conflictIds.has(item.id)}
        onPress={openSession}
      />
    ),
    [bookedIds, conflictIds, openSession],
  );

  if (isLoading) {
    return <StatusView mode="loading" message="Loading sessions..." />;
  }

  if (isError) {
    return (
      <StatusView
        mode="error"
        message={error instanceof Error ? error.message : 'Could not load sessions.'}
        onRetry={() => void refetch()}
      />
    );
  }

  const isFiltering = query !== '' || category !== 'All';

  return (
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <TextInput
          accessibilityLabel="Search sessions"
          placeholder="Search subject or tutor"
          placeholderTextColor={colors.muted}
          value={query}
          onChangeText={setQuery}
          style={styles.search}
          autoCorrect={false}
        />

        {isFiltering && (
          <Pressable accessibilityRole="button" onPress={clear} style={styles.clear}>
            <Text style={styles.clearText}>Clear</Text>
          </Pressable>
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
        style={styles.chipBar}
      >
        {CATEGORIES.map((c) => (
          <FilterChip
            key={c}
            label={c}
            selected={category === c}
            onPress={() => setCategory(c)}
          />
        ))}
      </ScrollView>

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        ListHeaderComponent={
          <Text style={styles.count}>
            {filtered.length} {filtered.length === 1 ? 'session' : 'sessions'}
          </Text>
        }
        ListEmptyComponent={
          <Text style={styles.empty}>No sessions match your search.</Text>
        }
        refreshing={isRefetching}
        onRefresh={() => void refetch()}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingBottom: 8,
    gap: 8,
  },
  search: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: colors.text,
  },
  clear: { paddingHorizontal: 10, paddingVertical: 8 },
  clearText: { color: colors.primary, fontWeight: '700' },
  chipBar: { flexGrow: 0, flexShrink: 0 },
  chips: {
    paddingHorizontal: 16,
    gap: 8,
    paddingBottom: 8,
    alignItems: 'center',
  },
  count: {
    marginHorizontal: 16,
    marginVertical: 8,
    color: colors.muted,
    fontWeight: '600',
  },
  empty: {
    textAlign: 'center',
    marginTop: 40,
    color: colors.muted,
    fontSize: 15,
  },
  listContent: { paddingBottom: 24 },
});
