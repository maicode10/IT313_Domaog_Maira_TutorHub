import { useLayoutEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import PrimaryButton from '@/components/PrimaryButton';
import { useSessions } from '@/hooks/useSessions';
import type { SessionDetailsProps } from '@/navigation/types';
import { colors } from '@/theme/colors';

export default function SessionDetailsScreen({ route, navigation }: SessionDetailsProps) {
  const { sessionId } = route.params; // only the id comes through the route
  const { data: sessions, isLoading } = useSessions();
  const session = sessions.find((s) => s.id === sessionId);

  useLayoutEffect(() => {
    if (session) navigation.setOptions({ title: session.subject });
  }, [navigation, session]);

  if (isLoading) return null;
  if (!session) return <Text style={styles.description}>This session was not found.</Text>;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={[styles.hero, { backgroundColor: session.color }]}>
        <Text style={styles.heroInitial}>{session.subject.charAt(0)}</Text>
      </View>
      <Text style={styles.subject}>{session.subject}</Text>
      <Text style={styles.tutor}>with {session.tutor}</Text>

      <View style={styles.infoCard}>
        <Info label="Category" value={session.category} />
        <Info label="Schedule" value={`${session.day} ${session.start_time}–${session.end_time}`} />
        <Info label="Room" value={session.room} />
        <Info label="Seats" value={String(session.seats)} />
      </View>

      <Text style={styles.description}>{session.description}</Text>

      <PrimaryButton
        title="Book this session"
        onPress={() => navigation.navigate('BookSession', { sessionId })}
      />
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
  subject: { marginTop: 12, fontSize: 24, fontWeight: '800', color: colors.text, textAlign: 'center' },
  tutor: { textAlign: 'center', color: colors.muted, marginTop: 2 },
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