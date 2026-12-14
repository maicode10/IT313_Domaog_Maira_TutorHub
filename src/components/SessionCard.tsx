import { memo } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';
import type { TutorSession } from '@/types/tutoring';

type Props = {
  session: TutorSession;
  booked: boolean;
  conflict?: boolean;
  onPress: (sessionId: number) => void;
};

function SessionCard({ session, booked, conflict = false, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${session.subject}`}
      onPress={() => onPress(session.id)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={[styles.initial, { backgroundColor: session.color }]}>
        <Text style={styles.initialText}>{session.subject.charAt(0)}</Text>
      </View>

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={styles.subject} numberOfLines={1}>
            {session.subject}
          </Text>
          {booked && (
            <View style={[styles.badge, styles.bookedBadge]}>
              <Text style={[styles.badgeText, styles.bookedText]}>Booked</Text>
            </View>
          )}
          {conflict && (
            <View style={[styles.badge, styles.conflictBadge]}>
              <Text style={[styles.badgeText, styles.conflictText]}>Conflict</Text>
            </View>
          )}
        </View>
        <Text style={styles.meta}>
          {session.category} · {session.day} {session.start_time}–{session.end_time}
        </Text>
        <Text style={styles.description} numberOfLines={2}>
          {session.description}
        </Text>
      </View>
    </Pressable>
  );
}

export default memo(SessionCard);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 12,
    gap: 12,

    ...Platform.select({
      ios: {
        shadowColor: colors.primaryDark,
        shadowOpacity: 0.12,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 3 },
      },
      android: { elevation: 3 },
      default: {},
    }),
  },
  pressed: { opacity: 0.75, transform: [{ scale: 0.98 }] },
  initial: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initialText: { color: colors.white, fontSize: 20, fontWeight: '700' },
  body: { flex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  subject: { flexShrink: 1, fontSize: 16, fontWeight: '700', color: colors.text },
  meta: { marginTop: 2, fontSize: 13, color: colors.primary, fontWeight: '600' },
  description: { marginTop: 4, fontSize: 13, color: colors.muted, lineHeight: 18 },
  badge: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  bookedBadge: { backgroundColor: colors.successLight },
  bookedText: { color: colors.success },
  conflictBadge: { backgroundColor: colors.warningLight },
  conflictText: { color: colors.warning },
});
